import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { SettingsClient } from "./settings-client";
import { getDailyUsageCount } from "@/lib/db/queries";
import { PLAN_LIMITS } from "@/lib/rate-limit";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const used = await getDailyUsageCount(session.user.id);
  const limit = PLAN_LIMITS[session.user.plan];

  return (
    <div className="mx-auto h-full w-full max-w-2xl overflow-y-auto px-4 py-8 md:px-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">設定</h1>
        <p className="text-muted-foreground">管理你的帳號與偏好</p>
      </div>

      <div className="mt-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>帳號</CardTitle>
            <CardDescription>你的基本資訊</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">名字</span>
              <span>{session.user.name ?? "—"}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Email</span>
              <span>{session.user.email}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">方案</span>
              <span className="font-medium">
                {session.user.plan === "free"
                  ? "免費"
                  : session.user.plan === "pro"
                    ? "付費"
                    : "Enterprise"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>今日用量</CardTitle>
            <CardDescription>每天午夜重置</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>已使用</span>
                <span className="font-medium">
                  {used} / {limit} 則
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all"
                  style={{
                    width: `${Math.min(100, (used / Math.max(1, limit)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>外觀</CardTitle>
            <CardDescription>主題切換</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-sm">主題</span>
            <ThemeToggle />
          </CardContent>
        </Card>

        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Danger</CardTitle>
            <CardDescription>
              刪除帳號將永久移除你所有的對話、訊息與用量紀錄，此動作無法復原。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SettingsClient />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
