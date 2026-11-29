import { linkIcon } from "@/components/home/brand";

const underline =
  "underline decoration-[var(--line)] decoration-1 underline-offset-[5px] transition-colors hover:decoration-[var(--accent)]";

/**
 * One project as a list item: its name (an h3, linked when there's something public), a note on the
 * right with an optional bold proof, and a description. Use inside a <ul> under an h2.
 */
export default function ProjectRow({
  title,
  href,
  description,
  note,
  proof,
}: {
  title: string;
  href?: string;
  description: string;
  note?: string;
  proof?: string;
}) {
  const brand = href ? linkIcon(href) : null;

  return (
    <li>
      <article>
        <header className="flex items-baseline justify-between gap-3">
          <h3 className="font-medium">
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className={underline}>
                {title}
              </a>
            ) : (
              title
            )}
          </h3>
          {(brand || proof || note) && (
            <p className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[var(--muted)]">
              {brand && <brand.Icon className="h-3 w-3" />}
              {proof && <strong className="font-semibold text-[var(--fg)]">{proof}</strong>}
              {note}
            </p>
          )}
        </header>
        <p className="mt-0.5 text-sm leading-relaxed text-[var(--soft)]">{description}</p>
      </article>
    </li>
  );
}
