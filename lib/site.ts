export const SITE = {
  name: "Auth0 DevRel Toolbox",
  tagline: "DevRel in a box",
  description:
    "Plan an Auth0 event with playbooks, runnable demos, workshops, speaker notes, and tools for finding local hosts and partners.",
  githubRepo: process.env.NEXT_PUBLIC_GITHUB_REPO ?? "mtliendo/demo-playground",
  codeSamplesUrl: "https://developer.auth0.com/resources/code-samples",
} as const;

export function issueTemplateUrl(
  template: "submit-demo.yml" | "submit-skill.yml" | "submit-presentation.yml",
) {
  return `https://github.com/${SITE.githubRepo}/issues/new?template=${template}`;
}
