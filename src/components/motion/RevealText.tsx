"use client";

import { useRef } from "react";

import { DURATION, EASE, gsap, SplitText, useGSAP } from "@/lib/gsap";

type Props = {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "p";
  delay?: number;
};

/**
 * SplitText 逐行進場：每行以 mask 遮罩由下方推入。
 *
 * 元素預設 opacity 0（避免分行前的閃動），由 GSAP 在分行完成後顯示；
 * 停用 JS 時由 globals.css 的 noscript 規則還原可見。
 */
export function RevealText({
  children,
  className = "",
  as: Tag = "h2",
  delay = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.to(el, { autoAlpha: 1, duration: 0.4, delay });
        return;
      }

      gsap.set(el, { autoAlpha: 1 });

      // autoSplit：字體載入或斷行改變時自動重新分行並重播動畫
      const split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115,
            duration: DURATION.reveal,
            stagger: 0.11,
            ease: EASE.out,
            delay,
          }),
      });

      return () => split.revert();
    },
    { scope: ref }
  );

  return (
    <Tag
      ref={ref as React.Ref<HTMLHeadingElement & HTMLParagraphElement>}
      className={`js-reveal ${className}`}
    >
      {children}
    </Tag>
  );
}
