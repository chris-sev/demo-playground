import { defineAgent } from "eve";
import { gateway, wrapLanguageModel } from "ai";

export default defineAgent({
  model: wrapLanguageModel({
    model: gateway(process.env.JESSICAI_MODEL || "openai/gpt-6-luna"),
    middleware: {
      specificationVersion: "v4",
      // Structured Eve turns deliver via a tool. Free text here costs a retry
      // and is never displayed. Keep both lookup and reply tools available.
      async transformParams({ params }) {
        if (!params.tools?.some((tool) => tool.name === "eve__reply")) return params;
        if (params.toolChoice && params.toolChoice.type !== "auto") return params;
        return { ...params, toolChoice: { type: "required" } };
      },
    },
  }),
  modelContextWindowTokens: Number(process.env.JESSICAI_CONTEXT_TOKENS || 1_050_000),
  reasoning: "none",
  defaultTools: false,
  limits: {
    sessionTimeoutMs: 2 * 60 * 60 * 1000,
    sessionUsage: ({ window }) =>
      window.outputTokens > 20000 || window.inputTokens - window.cacheReadTokens > 180000,
  },
});
