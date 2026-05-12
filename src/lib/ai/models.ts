import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";

const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});
const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });
const deepseek = createOpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY,
  name: "deepseek",
});

export type ModelTier = "free" | "pro";

export interface ModelDefinition {
  id: string;
  label: string;
  provider: string;
  tier: ModelTier;
  description: string;
  // Pricing in USD per 1M tokens (approx, for cost tracking)
  inputPricePerM: number;
  outputPricePerM: number;
  /**
   * Returns the AI SDK model. Lazy so missing API keys don't crash module load —
   * they only fail when that particular model is invoked.
   */
  build: () => ReturnType<
    | typeof openai
    | typeof anthropic
    | typeof google
    | typeof groq
    | typeof deepseek
  >;
}

export const MODELS: Record<string, ModelDefinition> = {
  "gpt-4o": {
    id: "gpt-4o",
    label: "GPT-4o",
    provider: "OpenAI",
    tier: "pro",
    description: "OpenAI 旗艦多模態模型，速度快、品質高",
    inputPricePerM: 2.5,
    outputPricePerM: 10,
    build: () => openai("gpt-4o"),
  },
  "gpt-4.1": {
    id: "gpt-4.1",
    label: "GPT-4.1",
    provider: "OpenAI",
    tier: "pro",
    description: "OpenAI 推理增強型，適合複雜任務",
    inputPricePerM: 2,
    outputPricePerM: 8,
    build: () => openai("gpt-4.1"),
  },
  "claude-sonnet-4-6": {
    id: "claude-sonnet-4-6",
    label: "Claude Sonnet 4.6",
    provider: "Anthropic",
    tier: "free",
    description: "Anthropic 平衡型主力，寫作與程式碼皆強",
    inputPricePerM: 3,
    outputPricePerM: 15,
    build: () => anthropic("claude-sonnet-4-6"),
  },
  "claude-opus-4-7": {
    id: "claude-opus-4-7",
    label: "Claude Opus 4.7",
    provider: "Anthropic",
    tier: "pro",
    description: "Anthropic 最強模型，深度推理與長文最佳",
    inputPricePerM: 15,
    outputPricePerM: 75,
    build: () => anthropic("claude-opus-4-7"),
  },
  "gemini-2.5-pro": {
    id: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro",
    provider: "Google",
    tier: "free",
    description: "Google 旗艦推理模型，長 context（1M tokens）",
    inputPricePerM: 1.25,
    outputPricePerM: 10,
    build: () => google("gemini-2.5-pro"),
  },
  "gemini-2.5-flash-lite": {
    id: "gemini-2.5-flash-lite",
    label: "Gemini 2.5 Flash Lite",
    provider: "Google",
    tier: "free",
    description: "Google 高速經濟款，免費 tier 寬鬆",
    inputPricePerM: 0.1,
    outputPricePerM: 0.4,
    build: () => google("gemini-2.5-flash-lite"),
  },
  "llama-3.3-70b": {
    id: "llama-3.3-70b",
    label: "Llama 3.3 70B (Groq)",
    provider: "Meta / Groq",
    tier: "free",
    description: "開源 Llama 3.3 70B，Groq 加速到 400+ tok/s",
    inputPricePerM: 0.59,
    outputPricePerM: 0.79,
    build: () => groq("llama-3.3-70b-versatile"),
  },
  "deepseek-chat": {
    id: "deepseek-chat",
    label: "DeepSeek Chat",
    provider: "DeepSeek",
    tier: "free",
    description: "DeepSeek V3，性價比極高",
    inputPricePerM: 0.27,
    outputPricePerM: 1.1,
    build: () => deepseek("deepseek-chat"),
  },
};

export const DEFAULT_MODEL_ID = "gemini-2.5-flash-lite";

export function isValidModelId(id: string): id is keyof typeof MODELS {
  return id in MODELS;
}

export function getModel(id: string) {
  if (!isValidModelId(id)) {
    throw new Error(`Unknown model id: ${id}`);
  }
  return MODELS[id];
}

export function calculateCost(
  modelId: string,
  promptTokens: number,
  completionTokens: number
): number {
  const m = MODELS[modelId];
  if (!m) return 0;
  return (
    (promptTokens / 1_000_000) * m.inputPricePerM +
    (completionTokens / 1_000_000) * m.outputPricePerM
  );
}
