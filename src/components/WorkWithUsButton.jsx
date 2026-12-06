import { useState } from 'react'
import { Link } from 'react-router-dom'
// Figma node 1052:943 ("CTA final button"): thinner outline by default, solid
// blob on hover. Both are 196x67.53 in Figma.
// Same shape as the Services CONTACT button (orange version of its blob): filled on
// hover, and at rest the same blob without its fill (border only, filter #hdr-ring).
import ctaBlob from '../assets/button-contact-orange.svg'

export default function WorkWithUsButton({ className = '' }) {
  const [hovered, setHovered] = useState(false)

  return (
    <Link
      to="/contact"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative flex h-[62.61px] w-[165.21px] shrink-0 cursor-pointer items-center justify-center ${className}`}
    >
      {/* Both circles are stacked and crossfaded via opacity (rather than an
          instant src swap) so the 200ms ease-in-out transition is visible. */}
      {/* Filter for the hover ring: the blob minus a copy of itself eroded by 4px, i.e. a
          4px border. */}
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <filter id="hdr-ring" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="erode" radius="4" result="inner" />
          <feComposite in="SourceGraphic" in2="inner" operator="out" />
        </filter>
      </svg>
      <img
        src={ctaBlob}
        alt=""
        className={`hdr-cta-outline absolute inset-0 size-full transition-opacity duration-200 ease-in-out ${
          hovered ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <img
        src={ctaBlob}
        alt=""
        className={`hdr-hover-orange hdr-cream absolute inset-0 size-full transition-opacity duration-200 ease-in-out ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <img
        src={ctaBlob}
        alt=""
        className={`hdr-hover-default hdr-img absolute inset-0 size-full transition-opacity duration-200 ease-in-out ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {/* Two stacked labels crossfaded by opacity: their colors follow the
          header's animated tone (the same .hdr-img filter as the logo, so all
          of them fade on exactly the same curve),
          which a CSS color transition on one span would fight. Hover (Figma node
          1052:943) is the solid orange blob with a cream label (ink blob on
          light sections); on the orange bar it is a
          solid cream blob with an orange label. */}
      <span className="relative top-[0.44px] text-[15.17px] font-medium leading-[1.4] whitespace-nowrap">
        <span
          className={`hdr-ink block text-[#4b2323] transition-opacity duration-200 ease-in-out ${hovered ? 'opacity-0' : 'opacity-100'}`}
        >
          LET'S TALK
        </span>
        <span
          aria-hidden="true"
          className={`hdr-hover-text absolute inset-0 block transition-opacity duration-200 ease-in-out ${hovered ? 'opacity-100' : 'opacity-0'}`}
        >
          LET'S TALK
        </span>
      </span>
    </Link>
  )
}
