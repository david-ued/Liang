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
    // 同源相對路徑（開發用的 /demo 素材）：靜態檔案伺服器會忽略這個參數，
    // 但 next/image 需要看到 width 被使用，否則會發出 loader 警告。
    return `${src}?w=${width}`;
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
