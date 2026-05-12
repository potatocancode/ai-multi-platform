import { NextResponse } from "next/server";

const REQUIRED = [
  "DATABASE_URL",
  "AUTH_SECRET",
] as const;

const RECOMMENDED = [
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "OPENAI_API_KEY",
  "ANTHROPIC_API_KEY",
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "GROQ_API_KEY",
  "DEEPSEEK_API_KEY",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
] as const;

export async function GET() {
  const missing = REQUIRED.filter((k) => !process.env[k]);
  const missingRecommended = RECOMMENDED.filter((k) => !process.env[k]);

  return NextResponse.json(
    {
      status: missing.length === 0 ? "ok" : "missing-required",
      missingRequired: missing,
      missingRecommended,
      timestamp: new Date().toISOString(),
    },
    { status: missing.length === 0 ? 200 : 503 }
  );
}
