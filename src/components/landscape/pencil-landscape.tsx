import type { CSSProperties } from "react";
import { LANDSCAPE_SVG } from "./landscape.generated";
import "./pencil-landscape.css";

/**
 * The pencil-sketch landscape: inline SVG that draws itself in with pure CSS when the page loads,
 * then stays still. No client JavaScript. Regenerate the strokes with
 * `node scripts/generate-landscape.mjs` (see that file for the per-tier count flags).
 *
 * Knobs:
 *   pace     multiplies every delay and duration (default 1.5; lower is faster)
 *   opacity  overall strength of the drawing (default 0.42)
 *   idPrefix makes the SVG ids unique when more than one landscape is on a page
 *   still    shows the finished drawing with no animation
 */
export default function PencilLandscape({
  pace,
  opacity,
  idPrefix = "ls",
  still = false,
  className = "",
}: {
  pace?: number;
  opacity?: number;
  idPrefix?: string;
  still?: boolean;
  className?: string;
}) {
  const style = {
    ...(pace !== undefined && { "--landscape-pace": pace }),
    ...(opacity !== undefined && { "--landscape-opacity": opacity }),
  } as CSSProperties;

  return (
    <div
      className={`landscape-frame ${still ? "landscape-still" : ""} ${className}`}
      style={style}
      // The SVG is generated at build time from our own script, never from user input.
      dangerouslySetInnerHTML={{ __html: LANDSCAPE_SVG.replaceAll("@", idPrefix) }}
    />
  );
}
