import Link from "next/link";
import { portfolioData } from "@/data/portfolio";
import { NAV } from "@/data/site";
import { SOCIAL_LINKS } from "@/components/home/brand";

/**
 * Footer: name, page links and social icons. The space below it lets the end of the page
 * scroll clear of the pencil landscape fixed along the bottom of the screen.
 */
export default function SiteFooter({ column = "max-w-[44rem]" }: { column?: string }) {
  const { profile } = portfolioData;

  return (
    <footer className={`mx-auto mt-20 w-full px-5 pb-[min(34vh,28vw)] ${column}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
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
      <nav aria-label="Elsewhere" className="mt-4 flex gap-4">
        {SOCIAL_LINKS.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
      </nav>
    </footer>
  );
}
