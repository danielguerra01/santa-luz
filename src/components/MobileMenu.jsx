import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import LogoTablet from './LogoTablet'
import iconHombre from '../assets/icon-hombre-v0.svg'
// Same hand-drawn underline the desktop footer uses under Instagram / email
// (cream art, so it is filtered to ink here; the SVG stretches to any width).
import underline from '../assets/footer-instagram-icon-cropped.svg'

// Figma's open nav overlay (node 1491:1959, "Nav menu tablet"): full-screen
// cream background, dark logo, and the three links centered on the full
// viewport (not just the space below the header). The close control itself
// is Header's own MenuToggle, kept mounted above this overlay (z-[60] vs.
// this z-50) so the same element morphs hamburger <-> X rather than a
// separate close icon swapping in.
const LINKS = [
  { label: 'FILMS', to: '/films' },
  { label: 'SERVICES', to: '/services' },
  { label: 'ABOUT', to: '/about' },
  { label: 'CONTACT', to: '/contact' },
]

export default function MobileMenu({ onClose }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-[#fff6e7]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15, ease: 'easeInOut' }}
    >
      <div className="flex items-start justify-between px-[32px] max-[430px]:px-[24px] pt-[32px] max-[430px]:pt-[24px] pb-5 min-[431px]:max-lg:px-[2.35vw] min-[431px]:max-lg:pt-[1.95vw]">
        <Link to="/" className="shrink-0" onClick={onClose}>
          <LogoTablet dark />
        </Link>
      </div>
      {/* The nav covers the whole screen (to center the links), so it ignores taps and only
          the links take them; otherwise it sat over the logo and the logo couldn't be tapped.
          On iPad (431-1023px) Safari's top bar (~86px) sits over the screen, so the
          links were centered on the visible page but looked low next to the whole
          screen. 86px of bottom padding lifts them by half of that (43px). */}
      <nav className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-[calc(25.522px_+_0.024179_*_(100vw_-_430px))] max-[430px]:gap-[25.522px] min-[431px]:max-lg:pb-[86px]">
        {LINKS.map(({ label, to }) => (
          <Link
            key={label}
            to={to}
            onClick={onClose}
            className="pointer-events-auto flex items-center justify-center p-[10px] font-space-grotesk text-[length:calc(18.703px_+_0.014351_*_(100vw_-_430px))] max-[430px]:text-[18.703px] font-medium text-[#4b2323]"
          >
            <span className="flex flex-col items-center">
              <span className="-mb-[2px]">{label}</span>
              {/* iPhone only. 4.5px = the footer's 3px under 18px text, scaled to 27px. */}
              <img
                src={underline}
                alt=""
                className="mt-[1.35px] hidden h-[4.05px] w-0 min-w-full max-[430px]:block"
              />
            </span>
          </Link>
        ))}
      </nav>

      {/* The man holding the sun, the landing's still frame (icon-hombre-v0.svg), centered at the
          bottom at the landing's size (80px x 0.85 on tablets, x 0.7225 on phones). Its art is
          cream (it sits on the hero video), so it is used as a mask over the ink brown. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[28px] flex justify-center">
        <div
          aria-hidden="true"
          className="size-[calc(63.58px_+_0.028769_*_(100vw_-_430px))] max-[430px]:size-[63.58px] bg-[#4b2323]"
          style={{
            // The art is cream, so it is used as a mask over the site's ink brown (#4b2323):
            // exact color, and it works in iOS Safari (its SVG/CSS filters did not).
            WebkitMaskImage: `url(${iconHombre})`,
            maskImage: `url(${iconHombre})`,
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
          }}
        />
      </div>
    </motion.div>
  )
}
