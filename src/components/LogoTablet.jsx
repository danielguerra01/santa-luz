import logoTabletLight from '../assets/logo-tablet.svg'
import logoTabletDark from '../assets/logo-tablet-dark.svg'

// Figma's tablet/mobile header (node 517:430, "Home - Santa Luz - Tablet - V6")
// uses a single flattened SVG mark instead of the desktop Logo's 5 separately
// positioned vectors — a distinct asset for this tier, not a resize of the
// desktop one. The open nav overlay (node 1491:1959) swaps it for a dark
// variant, since the overlay's background flips to cream.
export default function LogoTablet({ className = '', dark = false }) {
  return (
    <img
      src={dark ? logoTabletDark : logoTabletLight}
      alt="Santa Luz"
      // 2026-12-03: below `lg` (where the header has the hamburger) the mark sits 5% of its
      // height higher in the bar (the hamburger moves up by the same px, Header.jsx).
      // 2026-12-06: below `lg` (phones and tablets only) another +5%; desktop unchanged.
      // 2026-12-03: then +8% (net 86.4% of the original). Every size below was first 20% smaller than before (was 118x95 on desktop,
      // 90.8x73.1 on phones; backups/LogoTablet.before-logo-20pct-smaller.jsx).
      // 118x95 from `lg` up; 10% smaller (106.2x85.5, same 118:95 ratio) on phones
      // (<= 430px) and another 10% (95.58x76.95) and another 5% (90.8x73.1) below 430px, anchored top-left. On tablets it follows the viewport (14.24vw wide = 116.8px at an
      // 820px iPad) between those two sizes.
      // 2026-12-07: +10% from `lg` up and +5% below it (phones and tablets).
      className={`h-[69.632px] w-[86.493px] min-[431px]:h-[clamp(81.444px,10.9163vw,90.493px)] min-[431px]:w-[clamp(101.162px,13.5645vw,112.403px)] lg:h-[90.288px] lg:w-[112.147px] max-lg:-translate-y-[10%] shrink-0 ${className}`}
    />
  )
}
