import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createConversation, listConversations } from "@/lib/db/queries";
import { isValidModelId, DEFAULT_MODEL_ID } from "@/lib/ai/models";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const list = await listConversations(session.user.id);
  return NextResponse.json({ conversations: list });
}

const createSchema = z.object({
  model: z.string().optional(),
  title: z.string().max(100).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = createSchema.parse(await req.json().catch(() => ({})));
  const model = body.model && isValidModelId(body.model) ? body.model : DEFAULT_MODEL_ID;
  const title = body.title ?? "新對話";

  const conv = await createConversation(session.user.id, model, title);
  return NextResponse.json({ conversation: conv });
}
