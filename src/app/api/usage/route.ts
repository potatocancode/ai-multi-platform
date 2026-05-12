import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDailyUsageCount } from "@/lib/db/queries";
import { PLAN_LIMITS } from "@/lib/rate-limit";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const plan = session.user.plan ?? "free";
  const used = await getDailyUsageCount(session.user.id);
  const limit = PLAN_LIMITS[plan];
  return NextResponse.json({
    used,
    limit,
    remaining: Math.max(0, limit - used),
    plan,
  });
}
