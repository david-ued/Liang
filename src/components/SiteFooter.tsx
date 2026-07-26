import type { SiteSettings } from "@/sanity/types";

export function SiteFooter({ settings }: { settings: SiteSettings | null }) {
  return (
    <footer className="px-4 py-10 text-sm text-neutral-500 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        {settings?.email && (
          <a
            href={`mailto:${settings.email}`}
            className="hover:text-neutral-100"
          >
            {settings.email}
          </a>
        )}
        {settings?.socialLinks?.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer noopener"
            className="hover:text-neutral-100"
          >
            {link.platform}
          </a>
        ))}
        <span className="ml-auto">
          © {new Date().getFullYear()} {settings?.siteTitle || "Portfolio"}
        </span>
      </div>
    </footer>
  );
}
