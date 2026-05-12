# 複合式 AI 網站

類似 Poe 的多模型 AI 聊天平台。一個帳號，可在同一介面切換 GPT-4o、Claude、Gemini、Llama、DeepSeek 等多種 AI 模型，支援會員系統、對話歷史、串流輸出。

## 技術棧

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **AI SDK**: Vercel AI SDK v4（多模型統一介面）
- **Auth**: Auth.js v5 (NextAuth) — Google OAuth + Email/Password
- **DB**: Neon Postgres + Drizzle ORM
- **Rate Limit**: Upstash Redis
- **UI**: Tailwind CSS + shadcn/ui
- **部署**: Vercel

## 快速開始

### 1. 安裝依賴
```powershell
npm install
```

### 2. 設定環境變數
複製 `.env.local.example` 為 `.env.local` 並填入：

```powershell
Copy-Item .env.local.example .env.local
```

需要申請的服務（皆有免費 tier）：

| 服務 | 申請連結 | 用途 |
|------|---------|------|
| **Neon** | https://neon.tech | 資料庫（必要） |
| **Auth Secret** | `openssl rand -base64 32` 或 https://generate-secret.vercel.app/32 | JWT 簽章（必要） |
| **Google Cloud** | https://console.cloud.google.com | Google OAuth（建議） |
| **OpenAI** | https://platform.openai.com/api-keys | GPT 模型 |
| **Anthropic** | https://console.anthropic.com | Claude 模型 |
| **Google AI Studio** | https://aistudio.google.com/apikey | Gemini |
| **Groq** | https://console.groq.com/keys | Llama 3（免費快） |
| **DeepSeek** | https://platform.deepseek.com | DeepSeek |
| **Upstash** | https://upstash.com | Redis 限流（必要） |

> 提示：**Neon、Upstash、Groq、Google AI Studio 皆有免費 tier，零成本即可跑起來。**
> OpenAI/Anthropic 需要付費 API key（首次有 USD 5 credit）。

#### Google OAuth 設定步驟

1. 到 [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. Create Credentials → OAuth Client ID → Web application
3. Authorized JavaScript origins: `http://localhost:3000`
4. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
5. 複製 Client ID 與 Client Secret 到 `.env.local`

### 3. 推送資料庫 Schema 到 Neon
```powershell
npm run db:push
```

### 4. 啟動開發伺服器
```powershell
npm run dev
```

打開 [http://localhost:3000](http://localhost:3000)。

---

## 常用指令

| 指令 | 用途 |
|------|------|
| `npm run dev` | 啟動開發伺服器 |
| `npm run build` | 建置生產版本 |
| `npm run start` | 啟動生產伺服器 |
| `npm run lint` | 執行 ESLint |
| `npm run db:push` | 直接同步 schema 到 DB（開發用） |
| `npm run db:generate` | 產生遷移 SQL |
| `npm run db:studio` | 開啟 Drizzle Studio 瀏覽資料 |

## 專案結構

```
src/
├── app/
│   ├── (auth)/                  公開：登入、註冊
│   ├── (app)/                   登入後：對話、設定
│   ├── api/                     後端 API（chat 串流、conversations CRUD…）
│   ├── pricing/                 定價頁
│   ├── page.tsx                 首頁
│   └── layout.tsx
├── components/
│   ├── ui/                      shadcn/ui 元件
│   ├── chat/                    對話 UI（model selector、bubble、input）
│   ├── sidebar/                 側邊欄
│   └── theme-*.tsx              主題切換
├── lib/
│   ├── auth.ts                  Auth.js 設定
│   ├── db/                      Drizzle schema + queries
│   ├── ai/models.ts             5+ AI 模型註冊
│   ├── rate-limit.ts            Upstash 每日配額
│   └── utils.ts
└── middleware.ts                受保護路由
```

## 安全性

- ✅ API key 全部 server-side，不會出現在前端 bundle
- ✅ 所有 AI 請求經過自家後端 proxy
- ✅ 每日訊息限制（免費 20 / pro 1000 / enterprise 10000）
- ✅ 訊息長度上限 8000 字
- ✅ 跨用戶資料隔離（每個 query 都加 `userId`）
- ✅ 付費模型 (GPT-4o、GPT-4.1、Claude Opus) 限付費方案
- ✅ Auth.js 內建 CSRF 防護
- ✅ Markdown 渲染加 `rehype-sanitize` 防 XSS

## 部署到 Vercel

1. 推 GitHub
2. 在 [Vercel](https://vercel.com) 匯入該 repo
3. **必須**在 Project Settings → Environment Variables 加入 `.env.local` 的所有變數
4. `AUTH_URL` 改為你的 Vercel 域名（例如 `https://yourapp.vercel.app`）
5. Google OAuth Console 加入該域名的 redirect URI
6. Deploy

> 📌 Vercel **Hobby** 方案 API route 上限 10 秒，長對話 + Claude Opus 可能超時。建議升級 **Pro**（60 秒），或將預設模型設為較快的 (Gemini / Groq)。

## 後續路線圖

- **Phase 1B**: 忘記密碼、FB OAuth、KaTeX 數學渲染、對話搜尋
- **Phase 2**: Bot 廣場、Stripe 訂閱、付費方案解鎖
- **Phase 3**: 圖片上傳（vision）、語音輸入（Whisper）、後台管理
- **Phase 4**: 進階 prompt injection 過濾、Apple Sign-In、i18n

## 授權

私人專案。
