import { actions } from "@/lib/usage";
import { increment, local, pages, sameOrigin } from "@/lib/usage-store";
export async function POST(request: Request) {
  if (!sameOrigin(request) || request.headers.get("content-type") !== "application/json")
    return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 512) return new Response(null, { status: 413 });
  const input = await request.json().catch(() => null);
  if (!input || !actions.includes(input.action) || !pages.has(input.path) || Object.keys(input).length !== 2)
    return new Response(null, { status: 400 });
  if (
    ["helpful", "partial", "blocked", "download"].includes(input.action) &&
    !/^\/(demos|playbooks)\//.test(input.path)
  )
    return new Response(null, { status: 400 });
  try {
    await increment(input.path, input.action, local(request));
  } catch {
    return new Response(null, { status: 503 });
  }
  return new Response(null, { status: 204 });
}
