import Link from "next/link";
import { Check, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

const plans = [
  {
    name: "免費",
    price: "NT$ 0",
    period: "/ 月",
    description: "適合個人嘗鮮",
    features: [
      { ok: true, text: "每日 20 則訊息" },
      { ok: true, text: "Claude Sonnet · Gemini · Llama · DeepSeek" },
      { ok: false, text: "GPT-4o / GPT-4.1" },
      { ok: false, text: "Claude Opus" },
      { ok: true, text: "對話歷史保存" },
      { ok: true, text: "Markdown / 程式碼渲染" },
    ],
    cta: "免費開始",
    href: "/register",
    highlighted: false,
  },
  {
    name: "付費",
    price: "NT$ 299",
    period: "/ 月",
    description: "重度使用者",
    features: [
      { ok: true, text: "每日 1,000 則訊息" },
      { ok: true, text: "全部 8 個模型" },
      { ok: true, text: "GPT-4o / GPT-4.1" },
      { ok: true, text: "Claude Opus（最強）" },
      { ok: true, text: "優先回應速度" },
      { ok: true, text: "未來新模型優先解鎖" },
    ],
    cta: "升級方案（即將推出）",
    href: "/register",
    highlighted: true,
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-5 w-5" />
            AI 多模型平台
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                登入
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">註冊</Button>
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold">簡單透明的方案</h1>
          <p className="mt-4 text-muted-foreground">
            隨時可升級，隨時可取消，沒有綁約。
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={
                plan.highlighted
                  ? "border-primary shadow-lg ring-1 ring-primary"
                  : ""
              }
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {plan.name}
                  {plan.highlighted && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-normal text-primary">
                      推薦
                    </span>
                  )}
                </CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="pt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {plan.features.map((f) => (
                  <div key={f.text} className="flex items-center gap-2 text-sm">
                    {f.ok ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <X className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className={f.ok ? "" : "text-muted-foreground"}>
                      {f.text}
                    </span>
                  </div>
                ))}
              </CardContent>
              <CardFooter>
                <Link href={plan.href} className="w-full">
                  <Button
                    className="w-full"
                    variant={plan.highlighted ? "default" : "outline"}
                    disabled={plan.highlighted}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>

        <p className="mt-12 text-center text-sm text-muted-foreground">
          付費方案 Stripe 串接即將開放，敬請期待。
        </p>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} AI 多模型平台
        </div>
      </footer>
    </div>
  );
}
