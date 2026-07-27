import type { PortableTextBlock } from "next-sanity";

/** 查詢展開後的 Sanity 圖片（含 lqip / 長寬比 metadata） */
export type SanityImage = {
  _key?: string;
  asset?: { _ref: string; _type: "reference" };
  /** 由 GROQ 展開的 CDN 原始網址，尺寸與品質參數由 next/image custom loader 追加 */
  url?: string | null;
  hotspot?: { x: number; y: number; height: number; width: number } | null;
  crop?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  } | null;
  lqip?: string | null;
  aspectRatio?: number | null;
  caption?: string | null;
};

export type WorkType = "photo" | "video";

export type CollectionRef = {
  title: string;
  slug: string;
};

/** 列表卡片用 */
export type WorkCard = {
  _id: string;
  title: string;
  slug: string;
  type: WorkType;
  year?: number | null;
  cover?: SanityImage | null;
  collection?: CollectionRef | null;
  playbackId?: string | null;
};

/** 內頁用 */
export type WorkDetail = WorkCard & {
  client?: string | null;
  description?: string | null;
  images?: SanityImage[] | null;
  /** Mux 回傳格式如 "16:9" */
  videoAspectRatio?: string | null;
};

export type Collection = {
  _id: string;
  title: string;
  slug: string;
  description?: string | null;
};

export type SocialLink = {
  platform: string;
  url: string;
};

export type SiteSettings = {
  siteTitle?: string | null;
  aboutText?: PortableTextBlock[] | null;
  email?: string | null;
  socialLinks?: SocialLink[] | null;
  ogImage?: SanityImage | null;
};
