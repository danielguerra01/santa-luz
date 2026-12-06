import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Link } from 'react-router-dom'
import LogoTablet from './LogoTablet'
import NavMenu from './NavMenu'
import WorkWithUsButton from './WorkWithUsButton'
import MenuToggle from './MenuToggle'
import MobileMenu from './MobileMenu'

// Below `lg` (1024px), Figma (node 517:430, "Home - Santa Luz - Tablet - V6",
// authored at a 768px frame) swaps the full nav + CTA button for a single
// hamburger icon and a different, flattened logo mark — one fixed layout
// covering both tablet and mobile, not a further mobile-only breakpoint.
export default function Header({ activePage = 'none', className = '', barColor }) {
  const [menuOpen, setMenuOpen] = useState(false)

  // The hamburger (and so the overlay's only close control) only exists below
  // `lg`. If the screen grows past it while the menu is open (an iPad turned to
  // landscape), the overlay would stay up with nothing to close it, so close it.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const closeOnDesktop = (event) => {
      if (event.matches) setMenuOpen(false)
    }
    query.addEventListener('change', closeOnDesktop)
    return () => query.removeEventListener('change', closeOnDesktop)
  }, [])

  // Lock body scroll while the full-screen nav overlay is open.
  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  return (
    <header
      // 2026-12-03: fixed at every width now (was absolute below `lg`; backup
      // backups/Header.before-fixed-all.jsx). From `lg` up the header is a fixed solid bar in the page's current color, so
      // content scrolls behind it instead of under bare logo/nav. Below `lg` it is
      // just placed at the top of the page (absolute, transparent) and scrolls away. Pages with a
      // changing backdrop set --header-bg on <html> as they go; static pages
      // pass barColor. Home has neither, so its hero stays full-bleed.
      className={`site-header ${activePage === 'none' ? 'on-video' : ''} fixed inset-x-0 top-0 z-10 ${className}`}
      style={barColor ? { '--header-bg': barColor } : undefined}
    >
      {/* The bar's color lives on this child, not on the fixed <header> itself: iOS 26 Safari
          tints its status bar with the background of fixed elements at the edge. */}
      <div aria-hidden="true" className="site-header-bg pointer-events-none absolute inset-0 max-lg:top-[6px] -z-10" />
      <div className={`flex items-start justify-between px-[32px] ${activePage === 'none' ? 'max-[430px]:px-[20px] min-[431px]:max-lg:px-[1.958vw]' : 'max-[430px]:px-[24px] min-[431px]:max-lg:px-[2.35vw]'} pt-[32px] max-[430px]:pt-[25.2px] pb-[32px] max-[430px]:pb-[7.1px] min-[431px]:max-lg:pt-[2.0475vw] min-[431px]:max-lg:pb-[0.147vw] lg:px-4 lg:pt-5 lg:pb-5`}>
        <Link to="/" className="shrink-0">
          {/* Same 118x95 flattened mark at every width. */}
          {!menuOpen && <LogoTablet className="hdr-img" />}
        </Link>
        <div className="hidden lg:block">
          <WorkWithUsButton />
        </div>
        <MenuToggle
          open={menuOpen}
          dark={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          // iPad range (431-1023px): the bars are drawn 10.25% larger than Figma
          // (37.5x19.85; the X scales with them), sit 10% of the logo's width
          // further left and 5% of its height lower than Figma, and the button is a
          // 44x44 touch target centered on them (the extra area is invisible, so
          // the offsets below are the icon's own, corrected for it). Phones stay
          // as Figma.
          className="relative z-[60] lg:hidden after:absolute after:content-[''] after:-inset-x-[1.7px] after:-inset-y-[0.9px] min-[431px]:max-lg:after:-inset-[2.2px] -translate-y-[clamp(7.757px,1.0397vw,8.618px)] max-[430px]:-translate-y-[6.632px] min-[431px]:max-lg:mr-[calc(1.42vw-3.25px)] min-[431px]:max-lg:mt-[calc(5px+0.573vw-12.075px)] min-[431px]:max-lg:h-[44px] min-[431px]:max-lg:w-[44px] min-[431px]:max-lg:[&>svg]:h-[19.85px] min-[431px]:max-lg:[&>svg]:w-[37.5px]"
        />
      </div>
      <NavMenu
        activePage={activePage}
        className="absolute top-5 left-1/2 hidden -translate-x-1/2 lg:flex"
      />
      <AnimatePresence>
        {menuOpen && <MobileMenu key="mobile-menu" onClose={() => setMenuOpen(false)} />}
      </AnimatePresence>
    </header>
  )
}
