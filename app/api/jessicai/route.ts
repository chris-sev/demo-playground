import { createHmac, randomUUID } from "node:crypto";
import { Client, type ClientSessionState } from "eve/client";
import { z } from "zod";
import { formats, guide } from "@/lib/advice";
import { pages, reserveTurn, sameOrigin } from "@/lib/usage-store";
import { extractDate, validDate } from "@/lib/plan";

export const maxDuration = 60;
const brief = z.object({
  format: z.string().max(80),
  date: z.string().max(10),
  people: z.string().max(5),
  city: z.string().max(80),
});
const requestData = z.object({
  question: z.string().trim().min(1).max(1200),
  today: z.string().refine(validDate),
  brief,
  session: z.string().max(2048).optional(),
});
const resultSchema = z.object({
  answer: z
    .string()
    .trim()
    .min(1)
    .max(1500)
    .describe("Conversational reply. Resource titles only in prose, no paths or URLs. The UI inserts links."),
  brief: brief.describe(
    "All four strings. Preserve prior values. Use empty string for missing. Date YYYY-MM-DD. People as digits. Format is the playbook slug.",
  ),
  paths: z.array(z.string()).max(5).describe("Relevant canonical Toolbox resource paths only."),
  extra: z
    .array(
      z.object({
        offset: z.number().int().min(-365).max(60),
        task: z.string().max(220),
        owner: z.string().max(60),
      }),
    )
    .max(4)
    .describe("New event-specific tasks only when planning. For advice and resource questions return []."),
});
type Output = z.infer<typeof resultSchema>;
const validBrief = (value: z.infer<typeof brief>) =>
  (!value.date || validDate(value.date)) &&
  /^\d{0,5}$/.test(value.people) &&
  (!value.format || formats().some((f) => f.slug === value.format));
export async function POST(req: Request) {
  if (!sameOrigin(req) || req.headers.get("content-type") !== "application/json")
    return new Response(null, { status: 403 });
  if (Number(req.headers.get("content-length")) > 12000) return new Response(null, { status: 413 });
  const input = requestData.safeParse(await req.json().catch(() => null));
  if (!input.success || !validBrief(input.data.brief)) return new Response(null, { status: 400 });
  const { question, brief: current, today, session } = input.data;
  const fallback = (notice?: string) =>
    Response.json({ ...guide(question, current, today), mode: "Playbook", notice, session });
  const secret = process.env.JESSICAI_SECRET;
  const baseUrl = process.env.JESSICAI_URL;
  if (!secret || secret.length < 32 || !baseUrl) return fallback();
  if (!/^https:\/\//.test(baseUrl) && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(baseUrl))
    return fallback();
  const sign = (value: string) => createHmac("sha256", secret).update(value).digest("hex");
  const saved = session?.split(".");
  let previous: { owner: string; state: ClientSessionState } | undefined;
  if (saved) {
    if (sign("session:" + saved[0]) !== saved[1]) return new Response(null, { status: 400 });
    previous = JSON.parse(Buffer.from(saved[0], "base64url").toString());
  }
  let stage = "quota";
  try {
    if (!(await reserveTurn(req)))
      return fallback("Eve has reached its daily limit. Using the playbook guide.");
    stage = "session";
    const owner = previous?.owner ?? randomUUID();
    const client = new Client({ baseUrl, auth: { bearer: owner + "." + sign(owner) } });
    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(45000)]);
    const handle = previous
      ? client.sessions.attach(previous.state.sessionId, previous.state)
      : (await client.sessions.create({ signal })).session;
    stage = "send";
    const message = JSON.stringify({
      today,
      dateHint: extractDate(question, today),
      current,
      question,
      formats: formats().map((f) => f.slug),
    });
    const delivery = await handle.send<Output>(message, { outputSchema: resultSchema, signal });
    stage = "response";
    const result = await delivery.result({ signal });
    if (result.status !== "completed") {
      stage = result.status;
      throw Error();
    }
    stage = "validation";
    const reply = resultSchema.parse(result.data);
    if (!validBrief(reply.brief)) throw Error();
    const encoded = Buffer.from(JSON.stringify({ owner, state: handle.state })).toString("base64url");
    return Response.json({
      ...reply,
      paths: reply.paths.filter((path) => pages.has(path)),
      mode: "Eve",
      session: encoded + "." + sign("session:" + encoded),
    });
  } catch (error) {
    console.warn("JessicAI unavailable", stage, error instanceof Error ? error.name : "unknown");
    return fallback("Eve is temporarily unavailable. Using the playbook guide.");
  }
}
