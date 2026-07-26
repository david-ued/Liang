# 攝影／影像作品集網站

Next.js（App Router）+ Sanity + Mux + GSAP 的個人作品集網站，部署於 Zeabur。

## 技術架構

| 層 | 技術 |
|---|---|
| 框架 | Next.js（App Router、TypeScript、`output: 'standalone'`） |
| 樣式 | Tailwind CSS v4 |
| 動畫 | GSAP（ScrollTrigger / SplitText / Flip）+ `@gsap/react` + Lenis |
| CMS | Sanity v3，Studio 嵌在 `/studio` |
| 圖片 | Sanity Image CDN + `next/image` custom loader（容器內不跑 sharp） |
| 影片 | Mux（`sanity-plugin-mux-input` 上傳、`@mux/mux-player-react/lazy` 播放） |
| 部署 | Zeabur 長駐容器 |

## 本地開發

```bash
pnpm install
cp .env.example .env.local   # 填入 Sanity project id 等
pnpm dev
```

- 前台：http://localhost:3000
- 後台：http://localhost:3000/studio

## 首次設定流程

1. **建立 Sanity 專案**：到 [sanity.io/manage](https://www.sanity.io/manage) 建立專案（free plan），
   把 Project ID 填入 `.env.local` 的 `NEXT_PUBLIC_SANITY_PROJECT_ID`，dataset 用 `production`（public）。
2. **CORS**：在 Sanity 專案設定 → API → CORS origins 加入 `http://localhost:3000` 與正式站網址（credentials 允許）。
3. **Mux**：到 [Mux Dashboard](https://dashboard.mux.com/settings/access-tokens) 建立 Access Token
   （權限勾 Mux Video 的 Read/Write）。第一次在 Studio 上傳影片時，外掛會跳出視窗要求貼入
   Token ID / Secret——貼入後儲存於 Sanity dataset 的私有文件，不會進前端 bundle。
4. **建立內容**：進 `/studio`，先填「網站設定」（網站名稱、about、email），再新增作品。

## 部署到 Zeabur

1. 專案 push 到 GitHub，在 Zeabur 建立服務並綁定此 repo（會自動偵測 Next.js standalone）。
2. 在 Zeabur 服務的 Variables 設定：
   - `NEXT_PUBLIC_SANITY_PROJECT_ID`
   - `NEXT_PUBLIC_SANITY_DATASET=production`
   - `SANITY_REVALIDATE_SECRET`（自訂隨機字串）
   - `NEXT_PUBLIC_SITE_URL`（正式站網址，如 `https://example.com`）
   - （dataset 為 private 時才需要）`SANITY_API_READ_TOKEN`
3. 綁定網域後，把正式站網址加入 Sanity CORS origins。

## Sanity Webhook（內容更新 → 網站自動更新）

1. 到 [sanity.io/manage](https://www.sanity.io/manage) → 專案 → API → Webhooks → Create webhook。
2. 設定：
   - **URL**：`https://<正式站網域>/api/revalidate`
   - **Trigger on**：Create、Update、Delete
   - **Filter**：`_type in ["work", "collection", "siteSettings"]`
   - **Projection**：`{ _type, slug }`
   - **HTTP method**：POST
   - **Secret**：與環境變數 `SANITY_REVALIDATE_SECRET` 相同的字串
3. 儲存後，在 Studio 發佈任何變更，前台約 1–2 秒內更新。

## 指令

```bash
pnpm dev          # 開發伺服器
pnpm build        # production build（standalone）
pnpm start        # 跑 production build
pnpm lint         # ESLint
pnpm typecheck    # TypeScript 檢查
```

## 內容模型

- `work`：作品（photo/video 二型，條件欄位＋驗證；`published` 上下架；後台拖拉排序）
- `collection`：系列（作品可選擇所屬系列）
- `siteSettings`：網站設定（singleton：網站名稱、about 文案、email、社群連結、OG 圖）
