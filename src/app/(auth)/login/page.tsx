import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "./login-form";
import { googleEnabled } from "@/lib/auth.config";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">登入</h1>
        <p className="text-sm text-muted-foreground">
          歡迎回來，繼續你的 AI 對話
        </p>
      </div>

      <Suspense fallback={<div className="h-64" />}>
        <LoginForm googleEnabled={googleEnabled} />
      </Suspense>

      <p className="text-center text-sm text-muted-foreground">
        還沒有帳號？{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          立即註冊
        </Link>
      </p>
    </div>
  );
}
