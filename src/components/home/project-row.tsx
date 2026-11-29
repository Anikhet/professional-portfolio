import { linkIcon } from "@/components/home/brand";

const underline =
  "underline decoration-[var(--line)] decoration-1 underline-offset-[5px] transition-colors hover:decoration-[var(--accent)]";

/** One project: linked name, a note on the right (with an optional bold proof), and a description. */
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
      <div className="flex items-baseline justify-between gap-3">
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className={`font-medium ${underline}`}>
            {title}
          </a>
        ) : (
          <span className="font-medium">{title}</span>
        )}
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[var(--muted)]">
          {brand && <brand.Icon className="h-3 w-3" />}
          {proof && <span className="font-semibold text-[var(--fg)]">{proof}</span>}
          {note}
        </span>
      </div>
      <p className="mt-0.5 text-sm leading-relaxed text-[var(--soft)]">{description}</p>
    </li>
  );
}
