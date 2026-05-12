import Link from "next/link";
import { RegisterForm } from "./register-form";
import { googleEnabled } from "@/lib/auth.config";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">建立帳號</h1>
        <p className="text-sm text-muted-foreground">
          每天 20 則免費訊息，立即開始
        </p>
      </div>

      <RegisterForm googleEnabled={googleEnabled} />

      <p className="text-center text-sm text-muted-foreground">
        已有帳號？{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          直接登入
        </Link>
      </p>
    </div>
  );
}
