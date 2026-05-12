import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getConversation,
  getConversationMessages,
} from "@/lib/db/queries";
import { ChatPanel } from "@/components/chat/chat-panel";
import { isValidModelId, DEFAULT_MODEL_ID } from "@/lib/ai/models";
import type { ChatMessage } from "@/components/chat/message-bubble";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ChatConversationPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const conv = await getConversation(id, session.user.id);
  if (!conv) notFound();

  const messages = (await getConversationMessages(id, session.user.id)) ?? [];
  const initialMessages: ChatMessage[] = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      content: m.content,
      model: m.model,
    }));

  const initialModel = isValidModelId(conv.model)
    ? conv.model
    : DEFAULT_MODEL_ID;

  return (
    <ChatPanel
      conversationId={id}
      initialModel={initialModel}
      initialMessages={initialMessages}
      userPlan={session.user.plan}
    />
  );
}
