import { streamText, type CoreMessage } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { messages as messagesTable, usageLogs, conversations } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { MODELS, calculateCost, isValidModelId } from "@/lib/ai/models";
import { checkDailyLimit } from "@/lib/rate-limit";

export const maxDuration = 60;
export const runtime = "nodejs";

const MAX_INPUT_LENGTH = 8000;

const requestSchema = z.object({
  conversationId: z.string().uuid(),
  model: z.string(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant", "system"]),
        content: z.string().max(MAX_INPUT_LENGTH),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse + validate
  let body;
  try {
    body = requestSchema.parse(await req.json());
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid request", detail: String(err) },
      { status: 400 }
    );
  }

  const { conversationId, model, messages } = body;

  if (!isValidModelId(model)) {
    return NextResponse.json({ error: "Unknown model" }, { status: 400 });
  }

  const modelDef = MODELS[model];

  // Plan-tier gating
  const plan = session.user.plan ?? "free";
  if (modelDef.tier === "pro" && plan === "free") {
    return NextResponse.json(
      { error: "此模型僅限付費方案，請升級或選擇免費模型。" },
      { status: 403 }
    );
  }

  // Daily quota
  const limit = await checkDailyLimit(session.user.id, plan);
  if (!limit.ok) {
    return NextResponse.json(
      {
        error: `每日訊息額度已用完（${limit.limit} 則）。明天再試或升級方案。`,
        remaining: limit.remaining,
      },
      { status: 429 }
    );
  }

  // Verify conversation ownership
  const [conv] = await db
    .select({ id: conversations.id })
    .from(conversations)
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, session.user.id)
      )
    );
  if (!conv) {
    return NextResponse.json(
      { error: "Conversation not found" },
      { status: 404 }
    );
  }

  // Persist user message (only the latest one — earlier ones already saved)
  const lastUser = messages[messages.length - 1];
  if (lastUser.role === "user") {
    await db.insert(messagesTable).values({
      conversationId,
      role: "user",
      content: lastUser.content,
    });
  }

  // Stream from provider
  let aiModel;
  try {
    aiModel = modelDef.build();
  } catch (err) {
    return NextResponse.json(
      { error: `模型 ${model} 設定錯誤：${String(err)}` },
      { status: 500 }
    );
  }

  const result = streamText({
    model: aiModel,
    messages: messages as CoreMessage[],
    onFinish: async ({ text, usage }) => {
      // neon-http driver doesn't support transactions; run sequentially.
      // The message insert is the most important — others are best-effort.
      try {
        await db.insert(messagesTable).values({
          conversationId,
          role: "assistant",
          content: text,
          model,
          promptTokens: usage.promptTokens ?? 0,
          completionTokens: usage.completionTokens ?? 0,
        });
      } catch (err) {
        console.error("Failed to save assistant message:", err);
        return;
      }

      try {
        await db.insert(usageLogs).values({
          userId: session.user.id,
          model,
          promptTokens: usage.promptTokens ?? 0,
          completionTokens: usage.completionTokens ?? 0,
          costUsd: String(
            calculateCost(
              model,
              usage.promptTokens ?? 0,
              usage.completionTokens ?? 0
            )
          ),
        });
      } catch (err) {
        console.error("Failed to log usage:", err);
      }

      try {
        await db
          .update(conversations)
          .set({ updatedAt: new Date() })
          .where(eq(conversations.id, conversationId));
      } catch (err) {
        console.error("Failed to bump conversation timestamp:", err);
      }
    },
    onError({ error }) {
      console.error("Streaming error:", error);
    },
  });

  return result.toDataStreamResponse({
    getErrorMessage: (error) => {
      console.error("Stream error:", error);
      if (error == null) return "未知錯誤";
      if (typeof error === "string") return error;
      if (error instanceof Error) return error.message;
      return JSON.stringify(error);
    },
  });
}
