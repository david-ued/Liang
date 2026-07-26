"use client";

import MuxPlayer from "@mux/mux-player-react/lazy";

import { muxPosterUrl } from "@/sanity/image";

/** Mux 回傳 "16:9" 之類的字串，轉成 CSS aspect-ratio 用的數值 */
function parseAspectRatio(value?: string | null): number {
  if (!value) return 16 / 9;
  const [w, h] = value.split(":").map(Number);
  if (!w || !h) return 16 / 9;
  return w / h;
}

export function MuxVideoPlayer({
  playbackId,
  aspectRatio,
  title,
}: {
  playbackId: string;
  aspectRatio?: string | null;
  title: string;
}) {
  return (
    <MuxPlayer
      playbackId={playbackId}
      streamType="on-demand"
      poster={muxPosterUrl(playbackId)}
      metadata={{ video_title: title }}
      accentColor="#e5e5e5"
      className="w-full bg-neutral-900"
      style={{ aspectRatio: parseAspectRatio(aspectRatio) }}
    />
  );
}
