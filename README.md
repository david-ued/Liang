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

- 前台：http://localhost:3333
- 後台：http://localhost:3333/studio

### 示範內容模式

Sanity 還沒有內容時，可在 `.env.local` 設 `NEXT_PUBLIC_DEMO_CONTENT=1`，
前台會改用 `src/sanity/demoContent.ts` 的假資料與 `public/demo/` 的測試圖
（程序化生成，非真實作品），走的是與正式資料完全相同的元件與動畫路徑。
業主開始建立內容後，把這個變數移除或留空即可。

## 首次設定流程

1. **建立 Sanity 專案**：到 [sanity.io/manage](https://www.sanity.io/manage) 建立專案（free plan），
   把 Project ID 填入 `.env.local` 的 `NEXT_PUBLIC_SANITY_PROJECT_ID`，dataset 用 `production`（public）。
2. **CORS**：在 Sanity 專案設定 → API → CORS origins 加入 `http://localhost:3333` 與正式站網址（credentials 允許）。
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

## 動畫層

| 效果 | 實作 |
|---|---|
| 平滑捲動 | Lenis，rAF 交給 GSAP ticker 統一驅動，與 ScrollTrigger 同一 frame 更新 |
| 標題進場 | SplitText 逐行遮罩推入（`RevealText`，`autoSplit` 處理字體載入與斷行） |
| 首頁 grid | 首屏卡片純 CSS 進場（不等 JS，避免延後 LCP）；其餘用 `ScrollTrigger.batch` 整列 stagger 揭開 |
| 捲動視差 | 每張卡片的圖層 `yPercent` scrub，框比圖高 8% 所以位移不會露邊 |
| 游標視差 | `gsap.quickTo` 讓封面隨游標輕微偏移（±2.4%） |
| 內頁大圖 | 逐張遮罩揭開 + 輕微視差（`PhotoSequence`） |
| 影片內頁 | Mux 縮圖打底，播放器 `canplay` 後 0.3s 淡入，避免黑框閃爍 |
| 系列篩選底線 | motion 的 `layoutId`（layout animation 表達「同一個元素換位置」最直接） |

所有 GSAP 動畫都寫在 `useGSAP()` scope 內，並以 `gsap.matchMedia()` 分流；
`prefers-reduced-motion: reduce` 時降級為單純淡入，Lenis 也完全不啟用。

### 縮圖 → 內頁 hero 的轉場（取捨說明）

PRD 允許 GSAP Flip 或 View Transitions 擇一。這裡用**瀏覽器原生 View Transitions API**：

- **不用 React `<ViewTransition>`**：它只存在於 React experimental channel，而 Next 16.2
  的 `needsExperimentalReact()` 不會因 `experimental.viewTransition` 切換 React 版本，
  穩定版 React 19.2 沒有這個匯出。為了一個轉場把整個專案換到 experimental React 不划算。
- **不用 GSAP Flip**：App Router 導頁時被點擊的 DOM 節點直接卸載，需要額外機制跨路由保留
  元素，複雜度高且容易與 ScrollTrigger 的量測互相干擾。
- **作法**：`TransitionLink` 在點擊當下把 `view-transition-name: work-hero` 掛到被點的縮圖，
  呼叫 `document.startViewTransition()`，並在 `usePathname` 變化時解除快照等待
  （附 700ms 安全網，導頁異常也不會卡在舊畫面）。內頁 hero 固定持有同一個名稱，
  因此文件中永遠只有一個同名元素。不支援的瀏覽器或 reduced-motion 時自動退回一般導頁。

## 內容模型

- `work`：作品（photo/video 二型，條件欄位＋驗證；`published` 上下架；後台拖拉排序）
- `collection`：系列（作品可選擇所屬系列）
- `siteSettings`：網站設定（singleton：網站名稱、about 文案、email、社群連結、OG 圖）
