// src/components/home/Mirror.tsx
// The interior photo framed as the salon's own wall mirror with a backlight.

import avif640 from "@/assets/salon/salon-640.avif"
import avif960 from "@/assets/salon/salon-960.avif"
import avif1536 from "@/assets/salon/salon-1536.avif"
import webp640 from "@/assets/salon/salon-640.webp"
import webp960 from "@/assets/salon/salon-960.webp"
import webp1536 from "@/assets/salon/salon-1536.webp"

const OUTLINE =
  "M24 1.500C39-1 49 5 61 4.500C75 4 87-1 94.500 12C101 24 98.500 40 97.500 52C96.500 66 101 80 92 91C83 101 70 96 56 96.500C43 97 33 102 18 98.500C3 95 .5 82 2 67C3.200 54-.5 43 .8 29C2.200 13 10 3.500 24 1.500Z"

const SIZES =
  "(min-width: 1248px) 590px, (min-width: 1024px) 48vw, calc(100vw - 32px)"

// The backlight. Safari ignores blur() on SVG shapes, so the soft falloff is
// built of nested strokes: a warm white rim that fades into amber.
const STEPS = 14
const REACH = 64
const brightness = (distance: number) =>
  0.9 * Math.exp(-((distance / 27) ** 2))

const GLOW = Array.from({ length: STEPS }, (_, i) => {
  const distance = (REACH * (STEPS - i)) / STEPS
  const litBefore = i === 0 ? 0 : brightness(distance + REACH / STEPS)
  const opacity = 1 - (1 - brightness(distance)) / (1 - litBefore)
  const fade = distance / REACH
  return {
    width: (distance * 2).toFixed(1),
    opacity: opacity.toFixed(3),
    color: `rgb(255,${Math.round(238 - 42 * fade)},${Math.round(218 - 80 * fade)})`
  }
})

const Mirror = ({ alt }: { alt: string }) => (
  // flatter in a short window, or the "Book" button drops below the fold
  <div className="relative pb-[66.66%] [@media(max-width:1023px)_and_(max-height:640px)]:pb-[min(50%,56vh)]">
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      // the light spreads over the header links and must not catch their taps
      className="light-up pointer-events-none absolute inset-0 size-full overflow-visible fill-none"
    >
      <defs>
        <path id="mirror-edge" d={OUTLINE} vectorEffect="non-scaling-stroke" />
        <clipPath id="mirror" clipPathUnits="objectBoundingBox">
          <path d={OUTLINE} transform="scale(.01)" />
        </clipPath>
      </defs>
      {GLOW.map(({ width, opacity, color }) => (
        <use
          key={width}
          href="#mirror-edge"
          stroke={color}
          strokeWidth={width}
          opacity={opacity}
        />
      ))}
      <use href="#mirror-edge" stroke="#fff6ea" strokeWidth={9} opacity={0.75} />
      <use href="#mirror-edge" stroke="#fffdf9" strokeWidth={4.5} />
    </svg>

    <picture>
      <source
        type="image/avif"
        srcSet={`${avif640} 640w, ${avif960} 960w, ${avif1536} 1536w`}
        sizes={SIZES}
      />
      <img
        src={webp960}
        srcSet={`${webp640} 640w, ${webp960} 960w, ${webp1536} 1536w`}
        sizes={SIZES}
        width={1536}
        height={1024}
        alt={alt}
        className="absolute inset-0 size-full object-cover [clip-path:url(#mirror)]"
        {...{ fetchpriority: "high" }}
      />
    </picture>
  </div>
)

export default Mirror
