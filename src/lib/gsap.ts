"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// 註冊一次即可；useGSAP 註冊後才能正確處理 context 清理
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** 全站共用的節奏，讓各處動畫感覺出自同一隻手 */
export const EASE = {
  /** 進場：快起慢收，適合 reveal */
  out: "expo.out",
  /** 位移：略帶重量 */
  soft: "power3.out",
} as const;

export const DURATION = {
  reveal: 1.15,
  meta: 0.9,
} as const;

/** ScrollTrigger 進場位置：元素頂端進入視窗 88% 時觸發 */
export const REVEAL_START = "top 88%";

export { gsap, ScrollTrigger, SplitText, useGSAP };
