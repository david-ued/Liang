import type { QueryParams } from "next-sanity";

import { client } from "./client";
import { isSanityConfigured } from "./env";

/**
 * 包一層 fetch：Sanity 尚未設定（placeholder project id）時回傳 fallback，
 * 讓專案在還沒綁定 Sanity 專案前也能 build / 起 dev server。
 */
export async function sanityFetch<T>({
  query,
  params = {},
  fallback,
}: {
  query: string;
  params?: QueryParams;
  fallback: T;
}): Promise<T> {
  if (!isSanityConfigured) {
    console.warn(
      "[sanity] NEXT_PUBLIC_SANITY_PROJECT_ID 尚未設定，前端先以空資料渲染"
    );
    return fallback;
  }
  return client.fetch<T>(query, params);
}
