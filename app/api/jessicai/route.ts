import { createHmac, randomUUID } from "node:crypto";
import { Client, type ClientSessionState } from "eve/client";
import { z } from "zod";
import { formats, guide } from "@/lib/advice";
import { pages, reserveTurn, sameOrigin } from "@/lib/usage-store";
import { approvedCommand, extractDate, sourcePaths, validDate } from "@/lib/plan";
import catalog from "@/agent/lib/catalog.json";

const sources = new Map(catalog.map((entry) => [entry.path, entry]));
const paths = Array.from(sources.keys());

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
    .describe("One or two short sentences. Do not repeat block items. Plain text only."),
  block: z
    .object({
      kind: z.enum(["agenda", "steps", "budget", "draft", "command"]),
      title: z.string().trim().min(1).max(80),
      items: z
        .array(
          z.object({
            label: z.string().max(70),
            detail: z.string().trim().min(1).max(1200),
          }),
        )
        .min(1)
        .max(10),
    })
    .nullable()
    .describe(
      "Null for a simple answer. Otherwise display a schedule, action list, cost breakdown, message or install command.",
    ),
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
  let previous: { owner: string; state: ClientSessionState; loaded?: string[] } | undefined;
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
    // Already supplied pages stay in Eve's session. Don't pay to submit the same
    // playbook on every follow-up. The tool can always read any page again.
    const loaded = sourcePaths(question, current, paths);
    const message = JSON.stringify({
      today,
      dateHint: extractDate(question, today),
      current,
      sources: loaded.filter((path) => !previous?.loaded?.includes(path)).map((path) => sources.get(path)),
      formats: formats().map((f) => f.slug),
      question,
    });
    const options = { outputSchema: resultSchema, signal };
    const resumed = previous && client.sessions.attach(previous.state.sessionId, previous.state);
    const { session: handle, delivery } = resumed
      ? { session: resumed, delivery: await resumed.send<Output>(message, options) }
      : await client.sessions.create<Output>({ message, ...options });
    stage = "response";
    const result = await delivery.result({ signal });
    if (result.status !== "completed") {
      stage = result.status;
      throw Error();
    }
    stage = "validation";
    const reply = resultSchema.parse(result.data);
    if (!validBrief(reply.brief)) throw Error();
    const cited = [...new Set(reply.paths)].filter((path) => pages.has(path) && sources.has(path));
    if (reply.block?.kind === "command") {
      const installs = cited.flatMap((path) => {
        const entry = sources.get(path);
        if (!path.startsWith("/skills/") || !entry || !("install" in entry) || !entry.install) return [];
        return Object.values(entry.install);
      });
      if (!approvedCommand(reply.block, installs)) {
        reply.block = null;
        reply.answer = "Open the skill’s installation instructions to confirm the command for your editor.";
        if (!installs.length) cited.push("/skills");
      } else if (reply.answer.includes(reply.block.items[0].detail)) {
        reply.answer = "Run this command in your terminal.";
      }
    }
    const encoded = Buffer.from(JSON.stringify({ owner, state: handle.state, loaded })).toString("base64url");
    return Response.json({
      ...reply,
      paths: cited,
      mode: "Eve",
      session: encoded + "." + sign("session:" + encoded),
    });
  } catch (error) {
    console.warn("JessicAI unavailable", stage, error instanceof Error ? error.name : "unknown");
    return fallback("Eve is temporarily unavailable. Using the playbook guide.");
  }
}
