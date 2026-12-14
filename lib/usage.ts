// Only these actions and canonical paths are accepted by the collector.
export const actions = [
  "view",
  "search_results",
  "search_empty",
  "result_open",
  "filter",
  "save",
  "unsave",
  "copy_link",
  "copy_setup",
  "copy_agenda",
  "copy_invitation",
  "copy_install",
  "copy_list",
  "cta_repo",
  "cta_readme",
  "cta_slides",
  "cta_skill_repo",
  "cta_resource",
  "cta_related_repo",
  "download",
  "check_task",
  "open_agenda",
  "rehearse",
  "finish_rehearsal",
  "open_directory",
  "helpful",
  "partial",
  "blocked",
  "open_planner",
  "ask_planner",
  "build_plan",
  "export_plan",
  "submit_click",
] as const;
export type Action = (typeof actions)[number];
export type Counts = Partial<Record<Action, number>>;
export type Report = {
  source: string;
  rows: { path: string; title: string; sample: boolean; counts: Counts }[];
};

export async function record(action: Action, path = location.pathname) {
  try {
    const response = await fetch("/api/usage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, path }),
      referrerPolicy: "no-referrer",
      keepalive: true,
    });
    return response.status === 204;
  } catch {
    return false;
  }
}
