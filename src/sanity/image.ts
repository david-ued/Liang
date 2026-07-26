import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";

import { dataset, projectId } from "./env";

const builder = createImageUrlBuilder({ projectId, dataset });

/** 產生 Sanity CDN 圖片 URL；尺寸與品質參數由 next/image custom loader 追加 */
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}

/** Mux 靜態縮圖（video 內頁 hero poster 用） */
export function muxPosterUrl(playbackId: string, width = 1600) {
  return `https://image.mux.com/${playbackId}/thumbnail.webp?time=1&width=${width}`;
}

/** Mux 動態縮圖（列表牆用，幾乎不花流量） */
export function muxAnimatedUrl(playbackId: string, width = 640) {
  return `https://image.mux.com/${playbackId}/animated.webp?start=1&end=5&width=${width}`;
}
