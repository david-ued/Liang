"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

import type { Collection } from "@/sanity/types";

/**
 * 系列篩選列。使用 motion 的 layoutId 讓底線在選項之間滑動——
 * 這種「同一個元素換位置」的動畫用 layout animation 表達最直接，
 * 其餘捲動與進場動畫仍由 GSAP 負責。
 */
export function CollectionFilter({
  collections,
  activeSlug,
}: {
  collections: Collection[];
  activeSlug?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (collections.length === 0) return null;

  const items = [
    { key: "__all__", title: "全部", href: "/", active: !activeSlug },
    ...collections.map((collection) => ({
      key: collection._id,
      title: collection.title,
      href: `/collection/${collection.slug}`,
      active: collection.slug === activeSlug,
    })),
  ];

  return (
    <nav className="mb-12 flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={`relative pb-1 transition-colors duration-300 ${
            item.active
              ? "text-neutral-100"
              : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          {item.title}
          {item.active && (
            <motion.span
              layoutId="collection-indicator"
              className="absolute inset-x-0 bottom-0 h-px bg-neutral-100"
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 400, damping: 36 }
              }
            />
          )}
        </Link>
      ))}
    </nav>
  );
}
