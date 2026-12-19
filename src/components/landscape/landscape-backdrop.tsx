import PencilLandscape from "./pencil-landscape";

/**
 * The pencil landscape as a fixed backdrop along the bottom of the viewport, on every page and
 * visible from the first moment, with the page content scrolling over it.
 */
export default function LandscapeBackdrop() {
  return (
    <div aria-hidden="true" className="landscape-backdrop">
      <PencilLandscape idPrefix="bg" fit="slice" />
    </div>
  );
}
