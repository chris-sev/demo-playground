import { getPlaybook, getDemo } from "@/lib/content";
export async function GET(_request: Request, { params }: RouteContext<"/download/[kind]/[slug]">) {
  const { kind, slug } = await params;
  const entry = kind === "playbooks" ? getPlaybook(slug) : kind === "demos" ? getDemo(slug) : undefined;
  if (!entry || !/^[a-z0-9-]+$/.test(slug)) return new Response(null, { status: 404 });
  const notes =
    entry.kind === "playbook"
      ? entry.body
      : [
          entry.repo,
          entry.experience,
          "## Requirements",
          ...[...entry.auth0Requirements, ...entry.otherRequirements].map((r) => "- " + r),
          "## Setup",
          entry.setup,
          ...(entry.talkTrack.length ? ["## Talking points", ...entry.talkTrack] : []),
        ].join("\n\n");
  const text = [
    "# " + entry.title,
    entry.oneLiner,
    notes.replace(/\]\(\/(?!\/)/g, "](" + new URL(_request.url).origin + "/"),
  ].join("\n\n");
  return new Response(text, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'attachment; filename="' + slug + '.md"',
      "X-Content-Type-Options": "nosniff",
    },
  });
}
