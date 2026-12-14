import { defineTool } from "eve/tools";
import { z } from "zod";
import catalog from "../lib/catalog.json";

export default defineTool({
  description:
    "Pass [] to discover all published Toolbox resources. Pass up to three paths for full content. /formats/ has agendas and demo options, /playbooks/ has logistics and funding, /demos/ has setup and talk tracks, /skills/ has installation, /presentations/ has talk outlines, /people/ has city role guides.",
  inputSchema: z.object({ paths: z.array(z.string()).max(3) }),
  execute: ({ paths }) =>
    paths.length
      ? catalog.filter((r) => paths.includes(r.path))
      : catalog.map(({ path, title, oneLiner, topics, sample }) => ({
          path,
          title,
          oneLiner,
          topics,
          sample,
        })),
});
