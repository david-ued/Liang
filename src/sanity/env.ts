export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-07-01";

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

// 尚未設定真實 project id 前用 placeholder，讓 build 可以先通過
export const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "placeholder";

export const isSanityConfigured = projectId !== "placeholder";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
