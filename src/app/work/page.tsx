import type { Metadata } from "next";
import { portfolioData } from "@/data/portfolio";
import SiteShell from "@/components/home/site-shell";
import ProjectRow from "@/components/home/project-row";

export const metadata: Metadata = { title: "Projects · Anikhet Mulky" };

/** Early learning projects, listed separately below the main list. */
const EARLIER = new Set(["MicroCart", "Apify Web Scraper", "Distance Visualizer", "ROI Calculator", "AirBnb Clone"]);

export default function WorkPage() {
  const { projects } = portfolioData;
  const recent = projects.filter((p) => !EARLIER.has(p.title));
  const earlier = projects.filter((p) => EARLIER.has(p.title));

  return (
    <SiteShell title="Projects" description="Things I've built on my own, newest and best first." active="/work">
      <ul className="space-y-6">
        {recent.map((p) => (
          <ProjectRow
            key={p.title}
            title={p.title}
            href={p.link || undefined}
            description={p.description}
            note={p.tags.slice(0, 2).join(" · ")}
          />
        ))}
      </ul>

      <h2 className="mb-4 mt-16 text-sm text-[var(--muted)]">Earlier</h2>
      <ul className="space-y-4">
        {earlier.map((p) => (
          <ProjectRow key={p.title} title={p.title} href={p.link || undefined} description={p.description} />
        ))}
      </ul>
    </SiteShell>
  );
}
