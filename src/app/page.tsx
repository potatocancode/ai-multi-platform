import Link from "next/link";
import { ArrowRight, Bot, Check, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { MODELS } from "@/lib/ai/models";

export default function LandingPage() {
  const featuredModels = Object.values(MODELS);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-5 w-5" />
            AI 多模型平台
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/pricing">
              <Button variant="ghost" size="sm">
                定價
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">
                登入
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">免費開始</Button>
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-4xl px-4 py-20 text-center md:py-32">
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            一個帳號 · 所有 AI
          </h1>
          <p className="mt-6 text-lg text-muted-foreground md:text-xl">
            在同一個介面切換 GPT-4o、Claude、Gemini、Llama、DeepSeek。
            <br className="hidden md:block" />
            對話歷史自動保存，串流即時回應，不再為了切換 AI 開五個分頁。
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                立即免費試用 <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" size="lg">
                查看方案
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            免費方案每日 20 則訊息 · 不需信用卡
          </p>
        </section>

        {/* Models */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-center text-3xl font-bold">支援的模型</h2>
            <p className="mt-3 text-center text-muted-foreground">
              全部頂級模型，一個入口
            </p>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredModels.map((m) => (
                <Card key={m.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{m.label}</CardTitle>
                      <span className="text-xs text-muted-foreground">
                        {m.provider}
                      </span>
                    </div>
                    <CardDescription>{m.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <span
                      className={
                        m.tier === "free"
                          ? "rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-600 dark:text-green-400"
                          : "rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400"
                      }
                    >
                      {m.tier === "free" ? "免費可用" : "付費方案"}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-3">
              <Zap className="h-8 w-8" />
              <h3 className="text-xl font-semibold">即時串流</h3>
              <p className="text-muted-foreground">
                字一個一個出現，不必等模型生成完才看結果。
              </p>
            </div>
            <div className="space-y-3">
              <Bot className="h-8 w-8" />
              <h3 className="text-xl font-semibold">隨時切換模型</h3>
              <p className="text-muted-foreground">
                同一個對話中切換不同 AI，比較不同模型的回答。
              </p>
            </div>
            <div className="space-y-3">
              <Check className="h-8 w-8" />
              <h3 className="text-xl font-semibold">永久保存對話</h3>
              <p className="text-muted-foreground">
                所有對話自動保存，可重新命名、搜尋、整理。
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-3xl px-4 py-20 text-center">
            <h2 className="text-3xl font-bold">準備好了嗎？</h2>
            <p className="mt-4 text-muted-foreground">
              註冊只要 30 秒，免費方案立即可用。
            </p>
            <Link href="/register" className="mt-8 inline-block">
              <Button size="lg">免費開始使用</Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} AI 多模型平台
        </div>
      </footer>
    </div>
  );
}
