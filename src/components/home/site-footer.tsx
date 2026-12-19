import Link from "next/link";
import { portfolioData } from "@/data/portfolio";
import { NAV } from "@/data/site";
import { SOCIAL_LINKS } from "@/components/home/brand";
import PencilLandscape from "@/components/landscape/pencil-landscape";

/**
 * Full-bleed footer: name and page links in the content column, then the pencil landscape
 * across the whole width, with the social icons on small paper chips over it.
 */
export default function SiteFooter({ column = "max-w-[44rem]" }: { column?: string }) {
  const { profile } = portfolioData;

  return (
    <footer className="mt-20">
      <div className={`mx-auto flex flex-wrap items-center justify-between gap-3 px-5 text-xs text-[var(--muted)] ${column}`}>
        <span>
          {profile.name} · {profile.location}
        </span>
        <nav aria-label="Pages" className="flex gap-4">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[var(--fg)]">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="relative mt-8 w-full">
        <PencilLandscape />
        <nav
          aria-label="Elsewhere"
          className="absolute left-1/2 top-[60%] flex -translate-x-1/2 -translate-y-1/2 gap-2 sm:gap-3"
        >
          {SOCIAL_LINKS.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="paper-chip text-[var(--soft)] transition-colors hover:text-[var(--accent)]"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
