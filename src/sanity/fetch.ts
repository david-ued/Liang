import type { QueryParams } from "next-sanity";

import { client } from "./client";
import { isSanityConfigured, useDemoContent } from "./env";
import {
  collectionBySlugQuery,
  collectionSlugsQuery,
  collectionsQuery,
  siteSettingsQuery,
  workBySlugQuery,
  workGridByCollectionQuery,
  workGridQuery,
  workSlugsQuery,
} from "./queries";

/** 示範內容以 dynamic import 載入，關閉時不會進 production bundle */
async function resolveDemo(
  query: string,
  params: QueryParams
): Promise<unknown> {
  const demo = await import("./demoContent");
  const slug = typeof params.slug === "string" ? params.slug : undefined;

  switch (query) {
    case workGridQuery:
      return demo.demoWorkCards;
    case workGridByCollectionQuery:
      return demo.demoWorkCards.filter((w) => w.collection?.slug === slug);
    case workBySlugQuery:
      return demo.demoWorkDetails.find((w) => w.slug === slug) ?? null;
    case workSlugsQuery:
      return demo.demoWorkCards.map((w) => w.slug);
    case collectionsQuery:
      return demo.demoCollections;
    case collectionBySlugQuery:
      return demo.demoCollections.find((c) => c.slug === slug) ?? null;
    case collectionSlugsQuery:
      return demo.demoCollections.map((c) => c.slug);
    case siteSettingsQuery:
      return demo.demoSiteSettings;
    default:
      return undefined;
  }
}

/**
 * 包一層 fetch：
 * - 開啟示範內容時回傳假資料（開發用）
 * - Sanity 尚未設定（placeholder project id）時回傳 fallback，讓專案仍可 build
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
  if (useDemoContent) {
    const demo = await resolveDemo(query, params);
    if (demo !== undefined) return demo as T;
  }

  if (!isSanityConfigured) {
    console.warn(
      "[sanity] NEXT_PUBLIC_SANITY_PROJECT_ID 尚未設定，前端先以空資料渲染"
    );
    return fallback;
  }

  return client.fetch<T>(query, params);
}
