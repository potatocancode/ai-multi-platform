# 複合式AI網站 MVP 功能統整

整理日期：2026-05-11

---

## 技術棧

- **框架**: Next.js 15.5 + React 19 + TypeScript
- **樣式**: Tailwind CSS + Radix UI
- **資料庫**: PostgreSQL (Neon) + Drizzle ORM
- **AI SDK**: Vercel AI SDK
- **認證**: Auth.js v5 (JWT + OAuth)
- **限流**: Upstash Redis

---

## 一、AI 多模型整合

| 功能 | 細項 |
|------|------|
| 支援 8 個 AI 模型 | GPT-4o、GPT-4.1、Claude Sonnet 4.6、Claude Opus 4.7、Gemini 2.5 Pro、Gemini 2.5 Flash Lite、Llama 3.3 70B、DeepSeek Chat |
| 模型切換 | 對話途中可切換模型 |
| 串流回應 | 即時串流輸出，含 token 計數 |
| 模型分級 | Free / Pro 模型分級，免費版無法使用 Pro 模型（有鎖頭圖示） |

---

## 二、對話管理

| 功能 | 細項 |
|------|------|
| 建立對話 | 新增對話並選擇使用模型 |
| 對話列表 | 側邊欄顯示所有對話，依最近活動排序 |
| 搜尋對話 | 依標題過濾對話 |
| 重新命名 | 點擊重新命名對話 |
| 刪除對話 | 有確認 Dialog，刪除後 cascade 清除所有訊息 |
| 自動跳轉 | 進入 /chat 自動跳轉至第一個對話或建立新對話 |
| 歷史訊息 | 載入完整對話歷史，含時間戳顯示 |

---

## 三、認證與帳號系統

| 功能 | 細項 |
|------|------|
| Email 註冊 | 名稱 + Email + 密碼（最少 8 字元），bcrypt 加密存儲 |
| Email 登入 | 帳密驗證，重複 email 檢查 |
| Google OAuth | 一鍵 Google 登入/註冊 |
| JWT Session | 基於 JWT 的 session 管理 |
| 受保護路由 | 未登入自動重導至登入頁 |
| 刪除帳號 | 一鍵刪除帳號，cascade 清除所有相關資料 |
| 方案分級 | Free / Pro / Enterprise 三種方案 |

---

## 四、用量控制與限流

| 功能 | 細項 |
|------|------|
| 每日配額 | Free: 20 則、Pro: 1,000 則、Enterprise: 10,000 則 |
| Redis 限流 | Upstash Redis 實作 rate limiting |
| 超額攔截 | 超過每日上限回傳 429，並顯示剩餘次數 |
| 用量記錄 | 每次對話記錄 model、prompt tokens、completion tokens、費用（USD） |
| 開發模式 | Redis 未設定時自動 fallback（不阻擋） |

---

## 五、UI / UX 功能

| 功能 | 細項 |
|------|------|
| 深淺色主題 | 深色/淺色/跟隨系統 三種模式切換 |
| 訊息串流 | 自動滾動至最新訊息 |
| 複製訊息 | 滑鼠懸停顯示複製按鈕 |
| Markdown 渲染 | 支援 GitHub Flavored Markdown、程式碼高亮（highlight.js）、HTML 消毒 |
| 範例提示詞 | 空對話狀態顯示範例 prompts |
| 自動展開輸入框 | Textarea 自動展開，最高 200px |
| 鍵盤快捷鍵 | Enter 送出、Shift+Enter 換行 |
| Toast 通知 | 操作成功/失敗即時通知（Sonner） |
| 載入狀態 | 串流中按鈕切換為停止、禁用避免重複送出 |
| 確認對話框 | 刪除等破壞性操作有確認 Dialog |
| 字數限制 | 每則訊息最多 8,000 字元 |

---

## 六、設定頁

| 功能 | 細項 |
|------|------|
| 帳號資訊 | 顯示名稱、Email、目前方案 |
| 每日用量 | 進度條顯示已用/上限/剩餘次數 |
| 主題切換 | 深色/淺色/系統切換 |
| 刪除帳號 | 附有確認警示的帳號刪除功能 |

---

## 七、公開頁面

| 頁面 | 功能細項 |
|------|---------|
| 首頁 / | 功能介紹、模型展示卡片、CTA 按鈕 |
| 定價頁 /pricing | Free NT$0、Pro NT$299/月、Enterprise 客製 三種方案比較 |
| 登入頁 /login | Email 登入 + Google OAuth |
| 註冊頁 /register | Email 註冊 + Google OAuth |

---

## 八、資料庫結構（已建立）

| 資料表 | 用途 |
|--------|------|
| users | 使用者帳號（含方案欄位） |
| accounts | OAuth 供應商連結 |
| sessions | JWT session 記錄 |
| verificationTokens | 驗證 token |
| conversations | 每位使用者的對話 |
| messages | 對話中的訊息（含 token 計數） |
| usageLogs | token 用量與費用記錄 |

---

## 九、API 端點（已實作）

| 端點 | 功能 |
|------|------|
| POST /api/register | 使用者註冊 |
| POST/GET /api/auth/[...nextauth] | Auth.js 認證處理 |
| GET/POST /api/conversations | 列出/建立對話 |
| GET/PATCH/DELETE /api/conversations/[id] | 查詢/改名/刪除對話 |
| GET /api/conversations/[id]/messages | 取得對話訊息 |
| POST /api/chat | 串流聊天（含配額驗證、限流、持久化） |
| GET /api/usage | 查詢當日用量 |
| DELETE /api/account | 刪除帳號 |
| GET /api/health | 健康檢查 |

---

## 備註：MVP 目前尚未包含的功能

- 付款串接（如 Stripe）
- Email 驗證流程
- 更完整的 Enterprise 功能
