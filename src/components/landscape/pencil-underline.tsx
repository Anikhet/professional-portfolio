import "./pencil-underline.css";

/**
 * A short pencil stroke under a heading: a tapered shape filled with a gradient that fades toward
 * its end, roughened with a grain filter, and revealed left to right with a clip-path when the
 * page loads. Place it inside a `relative` inline-block wrapper around the heading text.
 */
export default function PencilUnderline({ id = "pu" }: { id?: string }) {
  return (
    <svg className="pencil-underline" viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-fade`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.9" />
          <stop offset="0.65" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <filter id={`${id}-grain`} x="-5%" y="-60%" width="110%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
          {/* Turn the noise into an alpha mask: mostly solid, with pale flecks where graphite skips. */}
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.7" result="mask" />
          <feComposite in="SourceGraphic" in2="mask" operator="in" result="grained" />
          <feDisplacementMap in="grained" in2="noise" scale="0.8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <path
        d="M2 8.2C40 6.1 92 7.2 142 6.1S200 5.3 218 6.2L218 7.1C182 7.8 124 9.4 72 10.1S22 10.9 2 10.7Z"
        fill={`url(#${id}-fade)`}
        filter={`url(#${id}-grain)`}
      />
    </svg>
  );
}
