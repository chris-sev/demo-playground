import { defineAgent } from "eve";
import { openai } from "eve/models/openai";

export default defineAgent({
  model: openai(process.env.JESSICAI_MODEL || "gpt-5-mini"),
  reasoning: "low",
  defaultTools: false,
  limits: {
    sessionTimeoutMs: 2 * 60 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.outputTokens > 20000 || window.inputTokens - window.cacheReadTokens > 180000,
  },
});
