import type { Metadata } from "next";
import { portfolioData } from "@/data/portfolio";
import { PROJECT_CATEGORIES } from "@/data/site";
import SiteShell from "@/components/home/site-shell";
import ProjectRow from "@/components/home/project-row";

export const metadata: Metadata = { title: "Projects · Anikhet Mulky" };

export default function WorkPage() {
  const groups = PROJECT_CATEGORIES.map((category) => ({
    ...category,
    projects: portfolioData.projects.filter((p) => p.category === category.id),
  })).filter((g) => g.projects.length > 0);

  return (
    <SiteShell title="Projects" description="Things I've built on my own, grouped by what they're for." active="/work">
      <nav aria-label="Project categories" className="-mt-4 mb-10 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {groups.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="text-[var(--muted)] hover:text-[var(--fg)]">
            {g.title}
          </a>
        ))}
      </nav>

      {groups.map((g) => (
        <section
          key={g.id}
          id={g.id}
          aria-labelledby={`${g.id}-heading`}
          className="grid scroll-mt-8 gap-4 border-t border-[var(--line)] py-8 sm:grid-cols-[11rem_1fr] sm:gap-8"
        >
          <div className="sm:sticky sm:top-8 sm:self-start">
            <h2 id={`${g.id}-heading`} className="text-sm font-medium">
              {g.title}
              <span className="ml-2 font-normal tabular-nums text-[var(--muted)]">
                <span className="sr-only">, </span>
                {g.projects.length}
                <span className="sr-only"> projects</span>
              </span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{g.blurb}</p>
          </div>
          <ul className={g.id === "earlier" ? "space-y-4" : "space-y-6"}>
            {g.projects.map((p) => (
              <ProjectRow
                key={p.title}
                title={p.title}
                href={p.link || undefined}
                description={p.description}
                note={g.id === "earlier" ? undefined : p.tags.slice(0, 2).join(" · ")}
              />
            ))}
          </ul>
        </section>
      ))}
    </SiteShell>
  );
}
