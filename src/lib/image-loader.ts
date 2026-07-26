"use client";

// next/image custom loader：把尺寸/品質參數交給外部 CDN 處理
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src;
  }

  if (url.hostname === "cdn.sanity.io") {
    url.searchParams.set("w", String(width));
    url.searchParams.set("auto", "format");
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("fit", "max");
    return url.toString();
  }

  if (url.hostname === "image.mux.com") {
    url.searchParams.set("width", String(width));
    return url.toString();
  }

  return src;
}
