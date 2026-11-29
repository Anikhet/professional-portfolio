import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { portfolioData } from "@/data/portfolio";
import { NAV, type NavHref } from "@/data/site";
import ThemeButton from "@/components/home/theme-button";

/** Layout for every page except the homepage: name back to home, nav, theme toggle, then the page. */
export default function SiteShell({
  title,
  description,
  active,
  children,
}: {
  title: string;
  description?: ReactNode;
  active: NavHref;
  children: ReactNode;
}) {
  const { profile } = portfolioData;

  return (
    <div className="min-h-screen text-[15px]">
      <main className="mx-auto max-w-[44rem] px-5 pb-20 pt-10 sm:pt-14">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <Link href="/" className="group flex items-center gap-2.5 font-medium">
            <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full">
              <Image src="/avatar-portrait.jpg" alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span className="group-hover:text-[var(--accent)]">{profile.name}</span>
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex gap-4 text-sm">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.href === active ? "page" : undefined}
                  className={
                    item.href === active ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"
                  }
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <ThemeButton />
          </div>
        </header>

        <h1 className="mt-14 text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-2 text-[var(--soft)]">{description}</p>}

        <div className="mt-10">{children}</div>

        <footer className="mt-20 text-xs text-[var(--muted)]">
          {profile.name} · {profile.location}
        </footer>
      </main>
    </div>
  );
}
