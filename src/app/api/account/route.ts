import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Cascade deletes will remove conversations, messages, usage_logs, accounts, sessions.
  await db.delete(users).where(eq(users.id, session.user.id));

  await signOut({ redirect: false });
  return NextResponse.json({ ok: true });
}
