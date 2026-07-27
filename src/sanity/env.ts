export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-07-01";

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

// 尚未設定真實 project id 前用 placeholder，讓 build 可以先通過
export const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "placeholder";

export const isSanityConfigured = projectId !== "placeholder";

/**
 * 開發用示範內容開關。設為 1 時前台改用 src/sanity/demoContent.ts 的假資料，
 * 讓版面與動畫在業主尚未建立內容前就能開發驗證。正式站不要設定此變數。
 */
export const useDemoContent = process.env.NEXT_PUBLIC_DEMO_CONTENT === "1";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
