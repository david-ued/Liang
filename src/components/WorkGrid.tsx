import type { WorkCard as WorkCardData } from "@/sanity/types";

import { WorkCard } from "./WorkCard";

export function WorkGrid({ works }: { works: WorkCardData[] }) {
  if (works.length === 0) {
    return (
      <p className="py-24 text-center text-sm text-neutral-500">
        目前沒有作品。到 /studio 新增第一件作品吧。
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {works.map((work, index) => (
        <WorkCard key={work._id} work={work} priority={index < 3} />
      ))}
    </div>
  );
}
