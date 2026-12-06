import { useState } from 'react'
import { Link } from 'react-router-dom'
import navUnderline from '../assets/nav-underline.svg'

// All three underlines share one size (70px wide; the art keeps its ratio, so the
// height matches too). It used to be 80px for SERVICES, which also made that line
// taller than the others; backups/NavMenu.before-equal-underline.jsx has that.
const UNDERLINE_WIDTH = 70
const LINKS = [
  { label: 'FILMS', to: '/films' },
  { label: 'SERVICES', to: '/services' },
  { label: 'ABOUT', to: '/about' },
]

export default function NavMenu({ className = '', activePage = 'none' }) {
  const [hoveredLabel, setHoveredLabel] = useState(null)

  return (
    <nav className={`flex h-[25px] items-center gap-5 ${className}`}>
      {LINKS.map(({ label, to }) => {
        const isActive = activePage === label.toLowerCase()
        const isEmphasized = isActive || hoveredLabel === label
        return (
          <Link
            key={label}
            to={to}
            onMouseEnter={() => setHoveredLabel(label)}
            onMouseLeave={() => setHoveredLabel(null)}
            className="relative flex items-center justify-center p-2.5 text-[15.17px] font-medium leading-[1.4] whitespace-nowrap"
          >
            <span
              className={`hdr-ink text-[#4b2323] transition-opacity duration-200 ease-out ${
                isEmphasized ? 'opacity-100' : 'opacity-75'
              }`}
            >
              {label}
            </span>
            <img
              src={navUnderline}
              alt=""
              className={`hdr-img absolute -bottom-1 left-1/2 max-w-none -translate-x-1/2 transition-opacity duration-200 ease-out ${
                isEmphasized ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ width: UNDERLINE_WIDTH }}
            />
          </Link>
        )
      })}
    </nav>
  )
}
