import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";

import { dataset, projectId } from "./env";
import type { SanityImage } from "./types";

const builder = createImageUrlBuilder({ projectId, dataset });

/**
 * 產生 Sanity CDN 圖片 URL；尺寸與品質參數由 next/image custom loader 追加。
 *
 * 一般渲染請直接用查詢展開的 `image.url`；這個 builder 保留給需要自行指定尺寸
 * 的場合（OG image 等 metadata，不經 next/image loader）。
 */
export function urlFor(source: SanityImage) {
  // 我們的 SanityImage 允許 url 為 null（GROQ 缺值時），與 builder 的型別不完全相符，
  // 但 builder 實際只用到 asset 參照。
  return builder
    .image(source as SanityImageSource)
    .auto("format")
    .fit("max");
}

/** Mux 靜態縮圖（video 內頁 hero poster 用） */
export function muxPosterUrl(playbackId: string, width = 1600) {
  return `https://image.mux.com/${playbackId}/thumbnail.webp?time=1&width=${width}`;
}

/** Mux 動態縮圖（列表牆用，幾乎不花流量） */
export function muxAnimatedUrl(playbackId: string, width = 640) {
  return `https://image.mux.com/${playbackId}/animated.webp?start=1&end=5&width=${width}`;
}
