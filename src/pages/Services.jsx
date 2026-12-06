import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import logoPrimario from '../assets/logo-primario.svg'
import cardBorder from '../assets/card-border-v2.svg'
import iconBaile from '../assets/icon-baile-color.svg'
import iconManos from '../assets/icon-manos-color.svg'
import buttonContactCream from '../assets/button-contact-cream.svg'
import arrowCurved from '../assets/arrow-curved-orange-tight.svg'
import servicesContent from '../content/services.json'

// Card is a fixed 571×319 box in Figma (matching the hand-drawn border
// art's own native size); every offset below is read straight off Figma's
// exact coordinates for each element, converted to a percentage of that
// 571×319 box so the whole card — border art included — scales as one
// proportional unit at any width instead of only being correct at 571px.
//
// The two cards are NOT mirror images of each other: "Originals"' title
// row sits further right (logo left 16.81%) than "Commissioned"'s (logo
// left 7.01%) — both cards' title rows are independently centered within
// the card, not offset by a shared rule, so that number only matches
// Figma's actual hand-placement by staying per-card instead of shared.
// The logo-to-title gap itself, though, is the same 20px on both cards,
// and the logo sits 8px above the title's own top edge on both too — both
// verified against Figma's own coordinates, not assumed to be symmetric.
//
// Each card's hand-drawn border is two full-width strokes (top + bottom) cut
// from one piece of art (571x65): a rounded bracket along the edge with a gap
// in the line and a short arm hanging down each side, 65px of the card's 289px
// at full size (the arms are separate from the bracket, so the border looks
// broken). Figma places that same art four times with different flips, which
// is why the two cards' corners differ: Originals mirrors it horizontally on
// top and vertically at the bottom; Commissioned uses it as is on top and
// turned 180 degrees at the bottom.
const CARDS = [
  {
    title: servicesContent.whatWeDo.cards[0].title,
    // Figma hard-breaks this description into three explicit lines rather
    // than letting it wrap naturally — matters because natural wrap at
    // this exact width breaks after a different word, producing only two
    // lines and throwing off every measurement below it.
    description: servicesContent.whatWeDo.cards[0].description,
    borders: { top: '-scale-x-100', bottom: '-scale-y-100' },
    logo: { left: '16.8126%', top: '6.13cqw' },
    titleText: { left: '54.2907%', top: '5.002cqw' },
    desc: { left: '7.8809%', top: '19.774cqw', width: '84.4133%' },
    deskWidth: 'lg:w-[460px]',
    titleNudge: 'lg:translate-x-[6px]',
  },
  {
    title: servicesContent.whatWeDo.cards[1].title,
    // Three hard-broken lines, like Originals (it ran as two on desktop).
    description: servicesContent.whatWeDo.cards[1].description,
    borders: { top: '', bottom: '-scale-100' },
    logo: { left: '7.0053%', top: '6.13cqw' },
    titleText: { left: '44.4834%', top: '5.002cqw' },
    desc: { left: '7.3555%', top: '19.774cqw', width: '85.2889%' },
    deskWidth: 'lg:w-[460px]',
    titleNudge: 'lg:translate-x-[10.6px]',
  },
]

// From `lg` up each card is only as wide as its own content (logo + title plus
// ~40px a side) and 211px tall. The content keeps its 571px design box, centred
// on the narrower card; the logo + title row is drawn 15% smaller there, the text
// keeps the Films size, and the hand-drawn border shrinks. Below `lg` the card is the 571x289 design scaled.
function ServiceCard({ title, description, borders, logo, titleText, desc, deskWidth, titleNudge, className = '' }) {
  return (
    <div className={`relative aspect-[571/289] lg:aspect-auto lg:h-[211px] w-[min(100%,571px,max(calc(60.8%_+_63.3px),calc(31.1%_+_252.2px)))] ${deskWidth} shrink-0 ${className}`}>
      <img src={cardBorder} alt="" className={`pointer-events-none absolute inset-x-0 top-0 w-full ${borders.top}`} />
      <img
        src={cardBorder}
        alt=""
        className={`pointer-events-none absolute inset-x-0 bottom-0 w-full ${borders.bottom}`}
      />
      <div className="absolute inset-y-0 left-0 w-full [container-type:inline-size] translate-y-[6.59%] min-[431px]:max-lg:translate-y-[11.26%] lg:translate-y-0 lg:left-1/2 lg:w-[571px] lg:-translate-x-1/2">
      <div className={`absolute inset-x-0 top-0 lg:origin-[50%_35px] lg:scale-[0.85] ${titleNudge}`}>
      <img
        src={logoPrimario}
        alt="Santa Luz"
        className="absolute h-[10.508cqw] w-auto"
        style={{ left: logo.left, top: logo.top, aspectRatio: '193.437/60' }}
      />
      <h2
        className="absolute font-gambarino text-[length:7.005cqw] leading-[1.4] whitespace-nowrap text-[#4b2323]"
        style={{ left: titleText.left, top: titleText.top }}
      >
        {title}
      </h2>
      </div>
      <p
        className="absolute text-center font-space-grotesk text-lg leading-[1.4] font-[450] max-[430px]:text-[16.15px] max-[430px]:font-[450] lg:leading-[1.3] lg:-translate-y-[9px] text-[#4b2323]"
        style={{ left: desc.left, top: desc.top, width: desc.width }}
      >
        {Array.isArray(description)
          ? description.map((line, i) => (
              <span key={line}>
                {i > 0 && <br />}
                {line}
              </span>
            ))
          : description}
      </p>
      </div>
    </div>
  )
}

const BACKGROUND = [255, 246, 231] // #fff6e7
const BAND_BACKGROUND = [247, 87, 55] // #f75737
const STATIC_ORANGE_BAND = true

const rgb = (c) => `rgb(${c.join(',')})`

// Distance (px) from the top of the screen at which the band's text ("If
// you're a brand...") starts the change back to black.
const TEXT_TRIGGER = 150

// Safety net for short screens: once the footer is this many px into view the
// backdrop is forced to black, with a shorter version of the same transition.
const FOOTER_FADE = 120

// The black <-> orange change behind the contact band. Every section stays
// transparent and a fixed full-viewport backdrop provides the color, so
// there's no hard edge in the layout. Both directions are the same time-based
// transition the Films page uses (1s, cubic-bezier(0.25, 0.1, 0.25, 1), set
// on the backdrop's className):
//   black -> orange: once the band's top passes the middle of the screen.
//   orange -> black: once the band's text reaches the top of the screen.
// Scrolling back up reverses each one the same way.
function useBandColorWash() {
  const backdropRef = useRef(null)
  const bandRef = useRef(null)
  const textRef = useRef(null)
  const handsRef = useRef(null)

  useEffect(() => {
    // 2026-12-03: the contact band is now a fixed orange block (bg on the section
    // itself), so the scroll-driven wash is off; the page stays cream and the header
    // keeps its normal colours. Previous version: backups/Services.before-static-orange-band.jsx
    if (STATIC_ORANGE_BAND) {
      document.documentElement.style.setProperty('--header-bg', rgb(BACKGROUND))
      return () => document.documentElement.style.removeProperty('--header-bg')
    }
    let orange = false
    let quick = false

    function recompute() {
      const band = bandRef.current
      const backdrop = backdropRef.current
      if (!band || !backdrop || !window.innerHeight) return
      const rect = band.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) return
      const vh = window.innerHeight
      // Stacked tablet layout (< 1024): the hands icon is the first thing in the
      // band, so it's the trigger; on desktop the paragraph is.
      const trigger = window.innerWidth < 1024 ? handsRef.current : textRef.current
      const textTop = trigger ? trigger.getBoundingClientRect().top : Infinity
      const footer = document.querySelector('footer')
      const footerInView = footer ? footer.getBoundingClientRect().top <= vh - FOOTER_FADE : false
      const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 1
      const nextOrange = rect.top <= vh / 2 && textTop > TEXT_TRIGGER && !footerInView && !atBottom
      const nextQuick = !nextOrange && (footerInView || atBottom) && rect.top <= vh / 2
      if (nextQuick !== quick) {
        backdrop.style.transitionDuration = nextQuick ? '0.35s' : ''
        if (textRef.current) textRef.current.style.transitionDuration = nextQuick ? '0.35s' : ''
        document.documentElement.style.setProperty('--header-bg-duration', nextQuick ? '0.35s' : '1s')
        quick = nextQuick
      }
      if (nextOrange !== orange) {
        orange = nextOrange
        backdrop.style.backgroundColor = rgb(orange ? BAND_BACKGROUND : BACKGROUND)
        // The contact paragraph turns cream (#fff6e7) with the orange wash, in the same fade.
        if (textRef.current) textRef.current.style.color = orange ? '#fff6e7' : '#4b2323'
        document.documentElement.style.setProperty('--header-bg', rgb(orange ? BAND_BACKGROUND : BACKGROUND))
        if (orange) document.documentElement.setAttribute('data-header-tone', 'orange')
        else document.documentElement.removeAttribute('data-header-tone')
      }
    }

    document.documentElement.style.setProperty('--header-bg', rgb(BACKGROUND))
    recompute()
    window.addEventListener('scroll', recompute, { passive: true })
    window.addEventListener('resize', recompute)
    const resizeObserver = new ResizeObserver(recompute)
    resizeObserver.observe(document.body)
    const heartbeat = setInterval(recompute, 250)
    return () => {
      document.documentElement.style.removeProperty('--header-bg')
      document.documentElement.style.removeProperty('--header-bg-duration')
      document.documentElement.removeAttribute('data-header-tone')
      window.removeEventListener('scroll', recompute)
      window.removeEventListener('resize', recompute)
      resizeObserver.disconnect()
      clearInterval(heartbeat)
    }
  }, [])

  return { backdropRef, bandRef, textRef, handsRef }
}

// Placement, size and angle of the two curved arrows between the cards, in px
// relative to the card container's top-left corner (angles are CSS degrees,
// clockwise; sx / sy scale the 142.56x131.16px arrow horizontally / vertically,
// 1 = full size). Keyframes are read off the Figma nodes at 1440px
// (1877:3024), 1280px (1842:2958), 899px (1856:3817), 700px (1860:3926) and
// 500px (1908:3302), and everything is linear in the screen width between
// them: the first arrow turns from 75deg to 100deg to 148deg, the second from
// -100deg through -90deg and -75deg to -30deg, and both shrink (and narrow,
// from 700px down) as the cards do. Above 1440px they hold the 1440px values;
// below 500px they keep their 500px proportions to the card they sit beside,
// shrinking with the cards, and disappear once the drawn arrow would cross the
// 32px page margin or touch a card.
// Desktop arrow size relative to Figma (two 20% steps down).
const DESKTOP_ARROW_SCALE = 0.64

// Centre of the drawn arrow (not of its box) relative to the element's top-left
// origin, after rotating it.
function arrowArtCentre(w, h, angle) {
  const a = (angle * Math.PI) / 180
  const xs = []
  const ys = []
  for (const [px, py] of ARROW_HULL) {
    const x = ((px - 13.2) / 486.6) * w
    const y = ((py - 32.7) / 447.7) * h
    xs.push(x * Math.cos(a) - y * Math.sin(a))
    ys.push(x * Math.sin(a) + y * Math.cos(a))
  }
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
}

// Desktop layout: picture the two cards and two arrows in a 2x2 grid. Columns
// are the cards' columns, rows are the cards' rows, and each arrow sits in the
// middle of the empty cell: the first beside "Originals" (above "Commissioned"),
// the second beside "Commissioned" (below "Originals").
function placeArrowsInGrid(a, b) {
  const container = a.parentElement
  const [card1, card2] = [...container.children].filter((el) => el.tagName === 'DIV')
  if (!card1 || !card2) return
  const centre = (el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 })
  const c1 = centre(card1)
  const c2 = centre(card2)
  const { first, second } = arrowLayout(window.innerWidth) // for the angles
  const w = 142.56 * DESKTOP_ARROW_SCALE
  const h = 131.16 * DESKTOP_ARROW_SCALE
  ;[
    [a, first.angle, c2.x, c1.y],
    [b, second.angle, c1.x, c2.y],
  ].forEach(([el, angle, cx, cy]) => {
    const art = arrowArtCentre(w, h, angle)
    el.style.display = 'block'
    el.style.width = `${w}px`
    el.style.height = `${h}px`
    el.style.left = `${cx - art.x}px`
    el.style.top = `${cy - art.y}px`
    el.style.transform = `rotate(${angle}deg)`
  })
}

const ARROW_KEYFRAMES = [
  { vw: 1440, sx: 1, sy: 1, first: { x: 882.64, y: 111.21, angle: 75 }, second: { x: 399.78, y: 542.27, angle: -100 } },
  { vw: 1280, sx: 1, sy: 1, first: { x: 893.64, y: 113.21, angle: 75 }, second: { x: 244.43, y: 531.99, angle: -90 } },
  { vw: 899, sx: 0.867, sy: 0.867, first: { x: 783.98, y: 127.88, angle: 100 }, second: { x: 36.89, y: 542.8, angle: -75 } },
  { vw: 700, sx: 0.6664, sy: 0.6664, first: { x: 605.03, y: 147.48, angle: 100 }, second: { x: 23.84, y: 387.05, angle: -75 } },
  { vw: 500, sx: 0.3332, sy: 0.5558, first: { x: 459.01, y: 219.93, angle: 148.19 }, second: { x: -22.9, y: 253.74, angle: -30 } },
]

// Width of a service card for a given container width: 571px from 899px up,
// 450px at 700px, 366px (the full container) at 430px, linear in between (and
// the full container below that, so nothing ever overflows).
function cardWidth(containerWidth) {
  return Math.min(containerWidth, 571, Math.max(0.608 * containerWidth + 63.3, 0.311 * containerWidth + 252.2))
}

// Outline of the drawn arrow (convex hull of its path, in the coordinates of
// arrow-curved-orange-tight.svg). The arrow's rotated bounding box has big
// empty corners, so fitting is judged on this outline, not on the box.
const ARROW_HULL = [[13.2,477.6],[15.1,464.0],[17.2,450.5],[20.1,437.2],[23.6,423.9],[30.7,397.8],[35.5,384.9],[40.7,372.3],[57.2,335.2],[70.1,311.4],[85.0,288.1],[92.5,276.7],[109.6,254.8],[118.9,244.3],[128.3,234.2],[138.2,224.2],[148.2,214.2],[169.0,194.7],[180.1,186.0],[191.9,177.0],[215.2,159.8],[227.8,151.6],[240.7,144.1],[253.9,136.7],[280.7,122.4],[460.9,33.5],[462.9,32.7],[464.6,32.9],[466.1,33.8],[472.0,38.9],[480.9,47.2],[494.2,60.0],[498.6,64.8],[499.6,67.3],[499.8,69.9],[499.5,71.0],[498.9,72.1],[493.8,77.2],[467.3,102.0],[17.0,480.3],[15.9,480.4],[14.8,480.2],[13.7,479.9],[13.3,478.7]]

// Horizontal extent of the drawn arrow relative to its origin (top-left corner
// of its box) once scaled by sx / sy and rotated by `angle`.
function arrowExtents(sx, sy, angle) {
  const w = 142.56 * sx
  const h = 131.16 * sy
  const a = (angle * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  let minX = Infinity
  let maxX = -Infinity
  for (const [px, py] of ARROW_HULL) {
    const x = ((px - 13.2) / 486.6) * w
    const y = ((py - 32.7) / 447.7) * h
    const rx = x * cos - y * sin
    minX = Math.min(minX, rx)
    maxX = Math.max(maxX, rx)
  }
  return { minX, maxX }
}

function arrowLayout(vw) {
  const top = ARROW_KEYFRAMES[0]
  const low = ARROW_KEYFRAMES[ARROW_KEYFRAMES.length - 1]
  if (vw >= top.vw) return { visible: true, sx: top.sx, sy: top.sy, first: top.first, second: top.second }
  if (vw < low.vw) {
    const width = vw - 64 // container width below 1024px
    const card = cardWidth(width)
    const k = card / cardWidth(low.vw - 64) // 1 at 500px
    const gap = Math.min(80, Math.max(50, 50 + 0.1111 * (vw - 430)))
    const secondTop = (card * 289) / 571 + gap
    const lowWidth = low.vw - 64
    const lowCard = cardWidth(lowWidth)
    const lowSecondTop = (lowCard * 289) / 571 + 50 + 0.1111 * (low.vw - 430)
    const first = { x: width + (low.first.x - lowWidth) * k, y: low.first.y * k, angle: low.first.angle }
    const second = {
      x: width - card + (low.second.x - (lowWidth - lowCard)) * k,
      y: secondTop + (low.second.y - lowSecondTop) * k,
      angle: low.second.angle,
    }
    const sx = low.sx * k
    const sy = low.sy * k
    const e1 = arrowExtents(sx, sy, first.angle)
    const e2 = arrowExtents(sx, sy, second.angle)
    // The arrows disappear once the drawn arrow would cross the 32px page margin
    // (the container's edge) or touch the card beside it.
    const fits =
      first.x + e1.maxX <= width &&
      first.x + e1.minX >= card + 2 &&
      second.x + e2.minX >= 0 &&
      second.x + e2.maxX <= width - card - 2
    return { visible: fits, sx, sy, first, second }
  }
  const index = ARROW_KEYFRAMES.findIndex((frame, i) => i > 0 && vw >= frame.vw)
  const from = ARROW_KEYFRAMES[index - 1]
  const to = ARROW_KEYFRAMES[index]
  const t = (from.vw - vw) / (from.vw - to.vw)
  const lerp = (a, b) => a + (b - a) * t
  const point = (a, b) => ({ x: lerp(a.x, b.x), y: lerp(a.y, b.y), angle: lerp(a.angle, b.angle) })
  return {
    visible: true,
    sx: lerp(from.sx, to.sx),
    sy: lerp(from.sy, to.sy),
    first: point(from.first, to.first),
    second: point(from.second, to.second),
  }
}

function useArrowLayout() {
  const firstRef = useRef(null)
  const secondRef = useRef(null)

  useEffect(() => {
    function place() {
      const a = firstRef.current
      const b = secondRef.current
      if (!a || !b) return
      if (window.innerWidth >= 1024) {
        placeArrowsInGrid(a, b)
        return
      }
      const { first, second, sx, sy, visible } = arrowLayout(window.innerWidth)
      const display = visible ? 'block' : 'none'
      ;[
        [a, first],
        [b, second],
      ].forEach(([el, spot]) => {
        el.style.display = display
        el.style.width = `${142.56 * sx}px`
        el.style.height = `${131.16 * sy}px`
        el.style.left = `${spot.x}px`
        el.style.top = `${spot.y}px`
        el.style.transform = `rotate(${spot.angle}deg)`
      })
    }
    place()
    // Card sizes settle after the web fonts load, so place again then.
    document.fonts?.ready.then(place)
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [])

  return { firstRef, secondRef }
}

export default function Services() {
  const { backdropRef, bandRef, textRef, handsRef } = useBandColorWash()

  // "How We Work": from 900px up the dancers figure is exactly as tall as the text
  // block beside it (heading cap-top to the paragraph's last line). The block's height
  // depends on wrapping, so it's measured; null below 900px keeps the fixed sizes.
  const hwwRowRef = useRef(null)
  const hwwTextRef = useRef(null)
  const [figureSize, setFigureSize] = useState(null)
  useEffect(() => {
    const row = hwwRowRef.current
    const text = hwwTextRef.current
    if (!row || !text) return undefined
    const measure = () => {
      if (window.innerWidth < 900) {
        setFigureSize(null)
        return
      }
      const size = Math.round((text.getBoundingClientRect().bottom - row.getBoundingClientRect().top) * 10) / 10
      setFigureSize((prev) => (prev === size ? prev : size))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(text)
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  const { firstRef, secondRef } = useArrowLayout()

  return (
    <div className="relative w-full">
      {/* The fixed layer itself has no background (iOS 26 Safari tints its status bar and
          toolbar with the background of fixed elements at the screen edges); the color lives
          on the absolute child. Previous version: backups/Services.before-tint-wrapper.jsx */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 max-lg:inset-y-[6px]">
        <div
          ref={backdropRef}
          className="absolute inset-0 transition-[background-color] duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
          style={{ backgroundColor: rgb(BACKGROUND) }}
        />
      </div>
      {/* Filter used by the CONTACT button's hover: the same blob without its fill, i.e. the
          shape minus a copy of itself eroded by 2.5px, leaving only the border. */}
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <filter id="band-ring" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="erode" radius="2.5" result="inner" />
          <feComposite in="SourceGraphic" in2="inner" operator="out" />
        </filter>
      </svg>

      <Header activePage="services" />

      {/* Figma "Services / Desktop / V4" (node 1826:2554, 1440px): heading and
          cards on 250px side margins from 1280px up, 115px at 1024-1279px so the arrows don't run into the text (the rest of the site uses 75px), heading cap-top at y=272, cards at
          y=367. Below `lg` the heading keeps the 94.5px-under-the-header rule. */}
      <section className="w-full px-[32px] max-[430px]:px-[24px] lg:px-[115px] xl:px-[250px] pt-[calc(210.07px_-_0.3612_*_clamp(35px,calc(35px_+_0.01852_*_(100vw_-_430px)),40px))] max-[430px]:pt-[177.55px] lg:pt-[212.19px]">
        <h1 className="text-center font-gambarino text-[35px] leading-[1.4] text-[#4b2323] max-[430px]:text-[31px] max-[430px]:leading-[1.15] lg:text-[38px] lg:leading-[1.15]">{servicesContent.whatWeDo.title}</h1>
        {/* Figma "Services / Desktop / 1440" (node 1877:3024), "/ 1280" (1842:2958),
            "/ 1024" (1843:3075) and "tablet / 1023" (1851:3465): the cards zigzag
            down the page, "Originals" on the left and "Commissioned" 80px lower
            on the right, with two curved arrows in the empty corners (see
            arrowLayout above). From 899px down the cards (and their text) scale with the container: 571px
            wide at 899px, 450px at 700px, and the full 366px column at 430px, where
            they sit one under the other. */}
        <div className="relative mx-auto mt-[34.6px] flex w-full max-w-[1290px] flex-col items-stretch gap-[clamp(50px,calc(50px_+_0.1111_*_(100vw_-_430px)),80px)] max-[430px]:gap-[32px] max-[699px]:mt-[clamp(30.1px,calc(31.2px_-_0.00409_*_(100vw_-_430px)),31.2px)] max-[430px]:mt-[28.71px] min-[700px]:max-[899px]:mt-[calc(30.1px_+_0.02282_*_(100vw_-_700px))] lg:mt-[43.1px] lg:gap-[48px]">
          {CARDS.map((card, i) => (
            <ServiceCard
              key={card.title}
              {...card}
              className={i === 0 ? 'self-start' : 'self-end'}
            />
          ))}
          <img
            ref={firstRef}
            src={arrowCurved}
            alt=""
            className="pointer-events-none absolute hidden h-[131.16px] w-[142.56px] origin-top-left"
          />
          <img
            ref={secondRef}
            src={arrowCurved}
            alt=""
            className="pointer-events-none absolute hidden h-[131.16px] w-[142.56px] origin-top-left"
          />
        </div>
      </section>

      {/* "How We Work": the dance icon sits at the left margin (its art starts
          at 75px at 1024px, 94px from 1280px up), the heading and paragraph are
          right-aligned to the 75px margin, and both start at the icon's top
          edge (cap-top of the heading = top of the icon). The paragraph is
          539px wide at 1024px and widens to 746px by 1280px. */}
      <section className="relative w-full px-[32px] max-[430px]:px-[24px] lg:px-[115px] xl:px-[250px] [--p:clamp(160px,calc(160px_+_0.201_*_(100vw_-_700px)),200px)] max-[699px]:[--p:clamp(140px,calc(140px_+_0.0741_*_(100vw_-_430px)),160px)] max-[430px]:[--p:117.5px] py-[var(--p)] min-[431px]:pb-[calc(var(--p)/2_-_2px)] max-[430px]:pb-0">
        {/* Thin brown dividers (tablet and desktop) between "What We Do", "How We Work" and
            the contact block, each halfway between the content on either side; full screen width. The phone layout has its own divider under the photo. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[calc(var(--p)/2)] h-[2px] max-[1023px]:h-[1.5px] band-line" />
        {/* Lower divider removed 2026-12-03: the orange band's own edge separates now. */}
        <div ref={hwwRowRef} className="mx-auto flex w-full max-w-[1290px] flex-col items-end max-[430px]:items-start gap-[74.7px] max-[699px]:gap-[clamp(66.8px,calc(66.8px_+_0.0293_*_(100vw_-_430px)),74.7px)] max-[430px]:gap-[44.5px] min-[900px]:flex-row min-[900px]:items-start min-[900px]:justify-between min-[900px]:gap-0">
          <img
            src={iconBaile}
            alt=""
            style={figureSize ? { width: figureSize, height: figureSize, marginLeft: -figureSize * 0.0864 } : undefined}
            className="h-[125.44px] w-[125.44px] shrink-0 -mr-[10.72px] max-[699px]:mt-[clamp(0px,calc(10px_-_0.037_*_(100vw_-_430px)),10px)] max-[699px]:h-[clamp(101.28px,calc(101.28px_+_0.08952_*_(100vw_-_430px)),125.44px)] max-[699px]:w-[clamp(101.28px,calc(101.28px_+_0.08952_*_(100vw_-_430px)),125.44px)] max-[430px]:h-[81.78px] max-[430px]:w-[81.78px] max-[430px]:mr-0 max-[430px]:-ml-[7.06px] max-[699px]:-mr-[clamp(8.64px,calc(8.64px_+_0.00768_*_(100vw_-_430px)),10.72px)] min-[900px]:mr-0 min-[900px]:h-[176px] min-[900px]:w-[176px] min-[900px]:-ml-[15.2px]"
          />
          <div ref={hwwTextRef} className="flex w-full flex-col items-end max-[430px]:items-start min-[900px]:-mt-[14.44px] min-[900px]:w-auto lg:-mt-[18.1px]">
            <h2 className="font-gambarino text-[40px] max-[699px]:text-[35px] leading-[1.4] text-[#4b2323] max-[430px]:text-left max-[430px]:text-[31px] max-[430px]:leading-[1.15] lg:text-[42px] lg:leading-[1.15]">{servicesContent.howWeWork.title}</h2>
            <p className="mt-[clamp(21.9px,calc(21.9px_+_0.0474_*_(100vw_-_700px)),31.3px)] mb-[clamp(-10.8px,calc(9.3px_-_0.101_*_(100vw_-_700px)),9.3px)] max-[699px]:mb-[clamp(9.3px,calc(59.7px_-_0.1867_*_(100vw_-_430px)),59.7px)] max-[699px]:mt-[clamp(18.1px,calc(18.1px_+_0.01407_*_(100vw_-_430px)),21.9px)] max-[699px]:text-[length:clamp(19.53px,calc(19.53px_+_0.00747_*_(100vw_-_430px)),21.55px)] max-[430px]:mt-[16px] max-[430px]:mb-0 max-[430px]:self-start max-[430px]:text-left max-[430px]:text-[19.53px] max-[430px]:leading-[1.4] min-[900px]:mb-0 w-[calc(100%_-_clamp(0px,calc(0.5075_*_(100vw_-_700px)),101px))] max-w-[746px] self-end text-right font-space-grotesk font-[450] text-[length:clamp(21.55px,calc(21.55px_+_0.02913_*_(100vw_-_700px)),27.36px)] leading-[1.4] text-[#4b2323] min-[900px]:w-[539px] min-[900px]:max-w-none min-[900px]:max-[1023px]:text-[27.36px] lg:text-[23.4px] min-[900px]:mt-[31.3px] lg:mt-[21px] lg:w-[539px]">
              {servicesContent.howWeWork.text}
            </p>
          </div>
        </div>
      </section>

      {/* iPhone only: the divider between "How We Work" and the contact block, the same
          58.75px from the text above and the band's content below. */}
      <div aria-hidden="true" className="hidden max-[430px]:mt-[58.75px] max-[430px]:block" />

      {/* The orange band: transparent, its color comes from the backdrop above.
          From 1280px up the text's cap-top sits 200px below the band's top edge
          and the hands icon is on the right; at 1024-1279px (Figma 1024 frame) the
          icon (scaled to 180px, art flush with the margin) sits above 40px text. On desktop
          the band ends 200px below the button, then 300px of black before the
          footer; below `lg` the footer's own 170px rule applies. */}
      <section ref={bandRef} className="band-static w-full bg-[#f75737] px-[32px] max-[430px]:px-[24px] pt-[108px] pb-0 lg:px-[75px] max-[1279px]:pt-[111.072px] max-[699px]:pt-[clamp(96.096px,calc(96.096px_+_0.055672_*_(100vw_-_430px)),111.072px)] max-[430px]:pt-[61.36px] max-[1023px]:pb-[102.528px] max-[699px]:pb-[clamp(88.704px,calc(88.704px_+_0.051389_*_(100vw_-_430px)),102.528px)] max-[430px]:pb-[56.64px] lg:max-[1279px]:pt-[99.15px] lg:max-[1279px]:pb-[101.25px] min-[1280px]:pb-[118px]">
        <div className="mx-auto flex w-full max-w-[1290px] flex-col items-start gap-16 max-[1023px]:gap-[65.6px] max-[699px]:gap-[clamp(65.6px,calc(77.4px_-_0.0437_*_(100vw_-_430px)),77.4px)] max-[430px]:gap-[39px] lg:flex-row lg:items-end lg:justify-between lg:gap-0">
          <div className="flex flex-col items-start lg:w-[68.6%]">
            <p ref={textRef} className="w-[calc(100%_-_clamp(0px,calc(0.0815_*_(100vw_-_430px)),22px))] max-w-[811px] lg:w-full lg:max-w-none font-space-grotesk text-[42px] max-[1023px]:text-[32px] max-[699px]:text-[28px] lg:text-[min(3.2vw,51.2px)] lg:leading-[1.17] leading-[1.4] max-[430px]:text-[32.8px] max-[430px]:leading-[1.1] max-[430px]:tracking-[-0.02em] max-[430px]:font-[450] font-normal text-[#fff6e7]">
              {servicesContent.contactBand.text}
            </p>
            <Link
              to="/contact"
              className="band-cta relative mt-[43.1px] max-[430px]:mt-[26px] max-[430px]:h-[52px] max-[430px]:w-[132px] flex h-[71px] w-[140px] lg:h-[56.8px] lg:w-[144px] shrink-0 items-center justify-center max-[1023px]:mt-[26.4px] max-[699px]:mt-[clamp(26.4px,calc(28.1px_-_0.0063_*_(100vw_-_430px)),28.1px)] max-[899px]:h-[clamp(56px,calc(56px_+_0.0754_*_(100vw_-_700px)),71px)] max-[899px]:w-[clamp(110px,calc(110px_+_0.1508_*_(100vw_-_700px)),140px)] max-[699px]:h-[clamp(51px,calc(51px_+_0.0185_*_(100vw_-_430px)),56px)] max-[699px]:w-[clamp(100px,calc(100px_+_0.037_*_(100vw_-_430px)),110px)]"
            >
              <img src={buttonContactCream} alt="" className="band-art band-cta-blob absolute inset-0 size-full" />
              <img src={buttonContactCream} alt="" className="band-art band-cta-ring absolute inset-0 size-full" />
              <span className="relative font-space-grotesk text-lg lg:text-[14.4px] max-[430px]:text-[14.4px] font-medium band-label max-[899px]:text-[length:clamp(15px,calc(15px_+_0.01508_*_(100vw_-_700px)),18px)] max-[699px]:text-[length:clamp(13px,calc(13px_+_0.0074_*_(100vw_-_430px)),15px)]">{servicesContent.contactBand.button}</span>
              <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-space-grotesk text-lg lg:text-[14.4px] max-[430px]:text-[14.4px] font-medium band-label-hover max-[899px]:text-[length:clamp(15px,calc(15px_+_0.01508_*_(100vw_-_700px)),18px)] max-[699px]:text-[length:clamp(13px,calc(13px_+_0.0074_*_(100vw_-_430px)),15px)]">{servicesContent.contactBand.button}</span>
            </Link>
          </div>
          <img
            ref={handsRef}
            src={iconManos}
            alt=""
            className="band-art h-[220px] w-[220px] shrink-0 lg:-mr-[44px] max-[1023px]:order-first max-[1023px]:-ml-[30.24px] max-[1023px]:h-[151.2px] max-[1023px]:w-[151.2px] max-[699px]:-ml-[clamp(25.2px,calc(25.2px_+_0.018648_*_(100vw_-_430px)),30.24px)] max-[699px]:h-[clamp(126px,calc(126px_+_0.09333_*_(100vw_-_430px)),151.2px)] max-[699px]:w-[clamp(126px,calc(126px_+_0.09333_*_(100vw_-_430px)),151.2px)] max-[430px]:h-[107.1px] max-[430px]:w-[107.1px] max-[430px]:-ml-[21.42px]"
          />
        </div>
      </section>

      <div className="h-[165.6px] max-[430px]:h-[61.3px] lg:h-[160px]" />

      <Footer />
    </div>
  )
}
