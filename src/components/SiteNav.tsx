import Link from "next/link";

export function SiteNav({ siteTitle }: { siteTitle: string }) {
  return (
    <header className="sticky top-0 z-50 bg-neutral-950/80 backdrop-blur">
      <nav className="flex items-baseline justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-base font-medium tracking-wide hover:opacity-70"
        >
          {siteTitle}
        </Link>
        <Link
          href="/about"
          className="text-sm text-neutral-400 hover:text-neutral-100"
        >
          About
        </Link>
      </nav>
    </header>
  );
}
