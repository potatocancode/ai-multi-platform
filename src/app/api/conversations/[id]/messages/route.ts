import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getConversationMessages } from "@/lib/db/queries";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const messages = await getConversationMessages(id, session.user.id);
  if (messages === null) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ messages });
}
