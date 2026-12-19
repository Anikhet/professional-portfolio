import type { Metadata } from "next";
import { portfolioData } from "@/data/portfolio";
import { WRITING_SAMPLES } from "@/data/site";
import SiteShell from "@/components/home/site-shell";
import { GitHubIcon, MediumIcon } from "@/components/home/brand";

export const metadata: Metadata = { title: "Writing · Anikhet Mulky" };

const underline =
  "underline decoration-[var(--line)] decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-[var(--accent)]";

export default function WritingPage() {
  const { writing, writingProfileUrl } = portfolioData;
  const entries = [
    ...WRITING_SAMPLES.map((w) => ({ ...w, Icon: GitHubIcon })),
    ...writing.map((w) => ({ title: w.title, href: w.url, blurb: w.blurb, date: "Medium", Icon: MediumIcon })),
  ];

  return (
    <SiteShell
      title="Writing"
      description="Notes on what I build and how. Some live in project repos, older posts are on Medium."
      active="/writing"
    >
      <ul className="space-y-7">
        {entries.map(({ title, href, blurb, date, Icon }) => (
          <li key={title}>
            <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3.5">
              <Icon className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--muted)] transition-colors group-hover:text-[var(--accent)]" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-4">
                  <span className={`font-medium ${underline}`}>{title}</span>
                  <span className="shrink-0 text-xs tabular-nums text-[var(--muted)]">{date}</span>
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-[var(--soft)]">{blurb}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <a
        href={writingProfileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 inline-block text-sm text-[var(--muted)] hover:text-[var(--fg)]"
      >
        All posts on Medium ↗
      </a>
    </SiteShell>
  );
}
