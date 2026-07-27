"use client";

import MuxPlayer from "@mux/mux-player-react/lazy";
import { useState } from "react";

import { muxPosterUrl } from "@/sanity/image";

/** Mux 回傳 "16:9" 之類的字串，轉成 CSS aspect-ratio 用的數值 */
function parseAspectRatio(value?: string | null): number {
  if (!value) return 16 / 9;
  const [w, h] = value.split(":").map(Number);
  if (!w || !h) return 16 / 9;
  return w / h;
}

/**
 * 內頁正片。先顯示 Mux 靜態縮圖當底，播放器 canplay 後以 0.3s 淡入蓋上，
 * 避免播放器初始化時的黑框閃爍。列表頁不會載入這個元件。
 */
export function MuxVideoPlayer({
  playbackId,
  aspectRatio,
  title,
}: {
  playbackId: string;
  aspectRatio?: string | null;
  title: string;
}) {
  const [ready, setReady] = useState(false);
  const ratio = parseAspectRatio(aspectRatio);

  return (
    <div
      className="relative overflow-hidden bg-neutral-900"
      style={{ aspectRatio: ratio }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={muxPosterUrl(playbackId)}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover"
      />
      <MuxPlayer
        playbackId={playbackId}
        streamType="on-demand"
        poster={muxPosterUrl(playbackId)}
        metadata={{ video_title: title }}
        accentColor="#e5e5e5"
        onCanPlay={() => setReady(true)}
        className="absolute inset-0 h-full w-full transition-opacity duration-300"
        style={{ opacity: ready ? 1 : 0 }}
      />
    </div>
  );
}
