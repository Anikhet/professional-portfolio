import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { portfolioData } from "@/data/portfolio";
import SiteShell from "@/components/home/site-shell";

export const metadata: Metadata = { title: "Off duty · Anikhet Mulky" };

const underline =
  "underline decoration-[var(--line)] decoration-1 underline-offset-[5px] transition-colors hover:decoration-[var(--accent)]";

export default function OffDutyPage() {
  const { games } = portfolioData;

  return (
    <SiteShell
      title="Off duty"
      description={
        <>
          When I&apos;m not building, I&apos;m doing visual astronomy (
          <Link href="/frames" className={`text-[var(--fg)] ${underline}`}>
            photos here
          </Link>
          ), making music in FL Studio, doing competitive programming, or playing one of these.
        </>
      }
      active="/off-duty"
    >
      <h2 className="mb-4 text-sm text-[var(--muted)]">Games I&apos;m playing</h2>
      <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-6">
        {games.map((g) => (
          <li key={g.name}>
            <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-[var(--card)]">
              <Image src={g.cover.src} alt={g.cover.alt} fill sizes="(min-width: 640px) 130px, 30vw" className="object-cover" />
            </div>
            <p className="mt-2 truncate text-sm font-medium">{g.name}</p>
            <p className="truncate text-xs text-[var(--muted)]">{g.status}</p>
          </li>
        ))}
      </ul>
    </SiteShell>
  );
}
