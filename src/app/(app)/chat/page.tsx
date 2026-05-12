import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createConversation, listConversations } from "@/lib/db/queries";
import { DEFAULT_MODEL_ID } from "@/lib/ai/models";

export default async function ChatIndexPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const list = await listConversations(session.user.id);
  const target = list[0] ?? (await createConversation(session.user.id, DEFAULT_MODEL_ID));
  redirect(`/chat/${target.id}`);
}
