import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

const registerSchema = z.object({
  email: z.string().email("無效的 email"),
  password: z.string().min(8, "密碼至少 8 字元"),
  name: z.string().min(1).max(50).optional(),
});

export async function POST(req: Request) {
  let body;
  try {
    body = registerSchema.parse(await req.json());
  } catch (err) {
    return NextResponse.json(
      { error: "資料格式錯誤", detail: String(err) },
      { status: 400 }
    );
  }

  const { email, password, name } = body;

  // Check duplicate
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email));

  if (existing) {
    return NextResponse.json(
      { error: "此 email 已註冊，請直接登入。" },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name: name ?? email.split("@")[0],
      plan: "free",
    })
    .returning({ id: users.id, email: users.email });

  return NextResponse.json({ user });
}
