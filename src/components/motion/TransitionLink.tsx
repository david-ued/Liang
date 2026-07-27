"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { startTransition, useEffect, useRef } from "react";

/**
 * 縮圖 → 內頁 hero 的共享元素轉場。
 *
 * 取捨說明：
 * React 的 <ViewTransition> 只存在於 experimental channel，而 Next 16 不會為
 * `experimental.viewTransition` 切換 React 版本，因此改為直接呼叫瀏覽器原生的
 * document.startViewTransition()。GSAP Flip 在 App Router 下需要跨路由保留被點擊的
 * DOM 節點（元素在導頁時就被卸載），複雜度高且容易與 ScrollTrigger 的量測打架，
 * 原生 API 由瀏覽器負責前後快照，穩定得多。
 *
 * 名稱固定為 work-hero：只有「被點擊的那一張」在導頁前暫時掛上，
 * 內頁 hero 則固定持有，因此同一份文件中永遠只有一個同名元素。
 */
export const WORK_HERO_VT = "work-hero";

/** 導頁完成前，view transition 會一直停在舊快照上，靠這裡解除等待 */
let pendingResolve: (() => void) | null = null;

export function ViewTransitionResolver() {
  const pathname = usePathname();

  useEffect(() => {
    pendingResolve?.();
    pendingResolve = null;
  }, [pathname]);

  return null;
}

type Props = React.ComponentProps<typeof Link> & {
  /** 要參與轉場的子元素選擇器（相對於此連結） */
  sharedSelector?: string;
};

export function TransitionLink({
  sharedSelector,
  onClick,
  children,
  ...linkProps
}: Props) {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    // 讓瀏覽器處理開新分頁 / 修飾鍵點擊等情境
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const href = typeof linkProps.href === "string" ? linkProps.href : null;
    if (!href) return;
    if (typeof document.startViewTransition !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();

    const shared = sharedSelector
      ? ref.current?.querySelector<HTMLElement>(sharedSelector)
      : null;
    if (shared) shared.style.viewTransitionName = WORK_HERO_VT;

    const transition = document.startViewTransition(() => {
      const navigated = new Promise<void>((resolve) => {
        pendingResolve = resolve;
      });
      startTransition(() => router.push(href));

      // 安全網：導頁若因故沒完成，最多停 700ms 就放行，避免畫面卡在舊快照
      return Promise.race([
        navigated,
        new Promise<void>((resolve) => setTimeout(resolve, 700)),
      ]);
    });

    transition.finished
      .catch(() => {})
      .finally(() => {
        if (shared?.isConnected) shared.style.viewTransitionName = "";
        pendingResolve = null;
      });
  };

  return (
    <Link ref={ref} onClick={handleClick} {...linkProps}>
      {children}
    </Link>
  );
}
