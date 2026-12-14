import { defineTool } from "eve/tools";
import { z } from "zod";
import catalog from "../lib/catalog.json";

export default defineTool({
  description:
    "List the complete public Toolbox with paths and topics (empty paths), or read up to three selected resources including their full instructions. Use /playbooks/dev-night for meetup advice.",
  inputSchema: z.object({ paths: z.array(z.string()).max(3) }),
  execute: ({ paths }) =>
    paths.length
      ? catalog.filter((r) => paths.includes(r.path))
      : catalog.map(({ path, title, oneLiner, sample }) => ({ path, title, oneLiner, sample })),
});
