import { defineTool } from "eve/tools";
import { z } from "zod";
import catalog from "../lib/catalog.json";

// Give Eve the paths up front so it can fetch the right pages on its first call.
const directory = catalog.map(({ path, title, sample }) =>
  [path, title, sample ? "(example only)" : ""].join(" ").trim(),
);

export default defineTool({
  description:
    "Read up to three paths together for full content. Pass [] if you need summaries and topics. " +
    "These are all published paths. Example presentations have no slides. Example city guides have no staff or partner contacts.\n" +
    directory.join("\n"),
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
