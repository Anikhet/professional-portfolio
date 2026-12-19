import type { Metadata } from "next";
import SiteShell from "@/components/home/site-shell";
import PencilLandscape from "@/components/landscape/pencil-landscape";

export const metadata: Metadata = {
  title: "Pencil landscape · Anikhet Mulky",
  robots: { index: false, follow: false },
};

const KNOBS = [
  ["pace", "Multiplies every delay and duration. Default 1.5 (about 15 seconds); 0.6 draws in about 7."],
  ["opacity", "Overall strength of the drawing. Default 0.42."],
  ["--a / --b / --c", "Strokes per tier, set when generating: contours, secondary lines, hatching."],
  ["--seed", "A different seed gives a different arrangement of the same scene."],
];

const replay = "underline decoration-[var(--line)] underline-offset-[5px] hover:decoration-[var(--accent)]";

export default function PencilLandscapeDemo() {
  return (
    <SiteShell
      title="Pencil landscape"
      description={
        <>
          Mission Peak at night, drawn stroke by stroke in pure CSS: about 1,000 pencil strokes, no
          JavaScript. Reload to watch it again:{" "}
          <a href="/lab/pencil-landscape" className={`text-[var(--fg)] ${replay}`}>
            replay
          </a>
          .
        </>
      }
    >
      <section aria-labelledby="default-heading" className="space-y-3">
        <h2 id="default-heading" className="text-sm text-[var(--muted)]">
          Default: pace 1.5, opacity 0.42 (as in the footer)
        </h2>
        <PencilLandscape idPrefix="demo-a" />
      </section>

      <section aria-labelledby="fast-heading" className="mt-12 space-y-3">
        <h2 id="fast-heading" className="text-sm text-[var(--muted)]">
          Faster and stronger: pace 0.6, opacity 0.8
        </h2>
        <PencilLandscape idPrefix="demo-b" pace={0.6} opacity={0.8} />
      </section>

      <section aria-labelledby="still-heading" className="mt-12 space-y-3">
        <h2 id="still-heading" className="text-sm text-[var(--muted)]">
          Finished drawing, no animation (what reduced-motion visitors see)
        </h2>
        <PencilLandscape idPrefix="demo-c" still opacity={0.8} />
      </section>

      <section aria-labelledby="knobs-heading" className="mt-14">
        <h2 id="knobs-heading" className="mb-4 font-medium">
          Tuning knobs
        </h2>
        <dl className="space-y-3 text-sm">
          {KNOBS.map(([name, what]) => (
            <div key={name} className="grid gap-1 sm:grid-cols-[9rem_1fr]">
              <dt className="font-medium">{name}</dt>
              <dd className="text-[var(--soft)]">{what}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-[var(--soft)]">
          Regenerate the strokes with <code>node scripts/generate-landscape.mjs --seed 7 --a 120 --b 250 --c 680</code>.
        </p>
      </section>
    </SiteShell>
  );
}
