import { timingSafeEqual } from "node:crypto";
import { local, report } from "@/lib/usage-store";
export async function GET(request: Request) {
  const expected = process.env.TOOLBOX_STATS_TOKEN;
  const provided = Buffer.from(request.headers.get("authorization") || "");
  const required = Buffer.from("Bearer " + expected);
  const isLocal = local(request);
  const preview = isLocal && process.env.TOOLBOX_LOCAL_STATS === "1" && !expected;
  if (
    !preview &&
    (!expected ||
      expected.length < 32 ||
      provided.length !== required.length ||
      !timingSafeEqual(provided, required))
  )
    return new Response(null, { status: 401 });
  const days = Number(new URL(request.url).searchParams.get("days"));
  try {
    return Response.json(await report(isLocal, [7, 30, 90].includes(days) ? days : 30), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
