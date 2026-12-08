import { useEffect, useRef } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import VideoThumbnail from '../components/VideoThumbnail'
import filmsContent from '../content/films.json'

// The texts, links and colors of each film live in src/content/films.json (the CMS edits
// that file). Layout and animation stay in this component. Previous version, with the
// data inline: backups/Films.before-json.jsx
const { films: FILMS, credits: CREDIT_LINES } = filmsContent

// Background color for each block, top to bottom. Powers the scroll color-wash
// below — a single fixed layer behind everything crossfades between these
// instead of each block carrying its own hard-edged background color. Derived
// from FILMS itself (plus the trailing footer black) so adding, removing, or
// reordering films never needs a second, hand-kept copy of this list.
const BACKGROUND_STEPS = [...FILMS.map((film) => film.bg), '#fff6e7']

// Contrasting text color for each of the same steps. Text sits on top of the
// one shared backdrop above, not on its own section's nominal background —
// so it needs to track whichever backdrop color is actually showing at that
// moment, in the same crossfade, rather than being fixed per-section.
const TEXT_STEPS = [...FILMS.map((film) => film.text), '#4b2323']

function setHeaderTone(textColor, bgColor) {
  const root = document.documentElement
  root.style.setProperty('--header-bg', bgColor)
  if (bgColor.toLowerCase() === '#f75737') root.setAttribute('data-header-tone', 'orange')
  else root.removeAttribute('data-header-tone')
}

// Same technique as gehlpeople.com's scroll color transition: a fixed,
// full-viewport layer sits behind all content (z-index below everything, so
// every section must be background-transparent for it to show through). A
// plain CSS transition drives the crossfade — measured directly off a
// recording of that studio's own site (scrolled back and forth past the
// trigger repeatedly to capture the same transition firing several times):
// each color-to-color transition took ~1000ms, landing closest to plain CSS
// `ease` (cubic-bezier(0.25, 0.1, 0.25, 1)) — a real deceleration curve, not
// a flat, nearly-linear one. That flatness is what read as a "switch" in an
// earlier pass here: the curve barely bent, so however fast or slow you
// scrolled past the trigger point, the color moved at a near-constant rate
// the whole way — nothing to make it feel eased. A genuine ease curve reads
// as smooth on its own, without needing to tie the animation to scroll
// distance itself (a fair bit more complex, and not how the reference site's
// own transition actually works either — its motion is time-based, not
// scroll-scrubbed, same as this).
//
// Trigger point (per the user's own spec, not a generic viewport-% guess):
// each color activates the instant that FILM's own thumbnail is bisected by
// the top of the viewport — i.e. the thumbnail's vertical midpoint has
// scrolled past y=0 — except the very last thumbnail, which triggers off its
// own top edge instead (see the comment inline below). thumbnailRefs holds
// one ref per film (index i); crossing thumbnail i's trigger activates
// colors[i + 1] (colors[0] is just the initial state — nothing triggers it).
//
// IntersectionObserver here is only a "something moved near a thumbnail,
// go recheck" signal — the actual math is exact getBoundingClientRect()
// arithmetic in recomputeActiveColor, run on every trigger, so the
// observer's own threshold/rootMargin tuning doesn't need to be precise.
//
// Text color rides along on the same activeIndex: one shared CSS variable
// (--film-text-color), set on the page's outer container so every section's
// text inherits it, updated in the same spot the backdrop's backgroundColor
// is. Each consumer (title, description, credits, the divider bar) declares
// its own `transition-[color]`/`transition-[background-color]` with the same
// duration/easing as the backdrop, so a CSS variable change crossfades on
// every element independently rather than needing a second ref per element.
function useScrollColorWash(backgroundColors, textColors) {
  const backdropRef = useRef(null)
  const containerRef = useRef(null)
  const thumbnailRefs = useRef([])
  const activeIndexRef = useRef(0)

  useEffect(() => {
    function recomputeActiveColor() {
      // A genuinely visible tab always has a positive viewport height: skip
      // rather than compute against a bogus threshold of 0 (which would
      // wrongly read as "nothing has been scrolled past yet").
      if (window.innerHeight <= 0) return
      let activeIndex = 0
      for (const thumb of thumbnailRefs.current) {
        if (!thumb) continue
        const rect = thumb.getBoundingClientRect()
        // A mounted thumbnail is never genuinely 0×0 at (0, 0) — real videos
        // always have real dimensions. A rect reading exactly that means
        // this specific layout read is stale, not that the thumbnail is
        // legitimately zero-sized, so bail on the whole call rather than
        // act on it (matches the innerHeight guard above).
        if (rect.width === 0 && rect.height === 0 && rect.top === 0 && rect.left === 0) return
      }
      const lastIndex = thumbnailRefs.current.length - 1
      const creditEls = containerRef.current ? containerRef.current.querySelectorAll('[data-film-credits]') : []
      thumbnailRefs.current.forEach((thumb, i) => {
        if (!thumb) return
        const rect = thumb.getBoundingClientRect()
        // Every thumbnail but the last triggers its color once it's bisected
        // by the top of the viewport (the user's "cut in half" spec). The
        // very last one triggers as soon as its own top edge reaches the
        // top instead — it's transitioning into the footer immediately
        // after, not into another thumbnail-bearing section, so firing
        // earlier keeps the crossfade comfortably clear of the footer's
        // own solid black rather than cutting it close.
        let trigger = i === lastIndex ? rect.top : rect.top + rect.height / 2
        // iPhone (<= 430px): the credits sit ABOVE the thumbnail, so the
        // thumbnail's midpoint only reaches the top ~200px after the credits
        // have already gone by. Switch as soon as the credits' top edge
        // touches the top of the viewport instead. The last project keeps its
        // thumbnail trigger so it never goes dark while its own video shows.
        if (window.innerWidth <= 430 && i !== lastIndex && creditEls[i]) {
          trigger = creditEls[i].getBoundingClientRect().top
        }
        // Desktop, scrolling back up (2026-12-07): once the color has moved past
        // this project, don't switch back until its thumbnail is well in view (the
        // same point at 40% of the screen), not just peeking under the header.
        const returnLine = window.innerWidth >= 1024 && activeIndexRef.current > i ? window.innerHeight * 0.4 : 0
        if (trigger <= returnLine) activeIndex = Math.min(i + 1, backgroundColors.length - 1)
      })
      // On a tall enough viewport, the page can run out of room to scroll
      // before the last thumbnail's midpoint ever reaches the top — the
      // trigger becomes mathematically unreachable, leaving the backdrop
      // stuck on an earlier color for the rest of the page. Scrolling to the
      // literal bottom always means "fully past everything", regardless of
      // where any one thumbnail's midpoint landed, so treat that as an
      // unconditional floor on the index.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        activeIndex = backgroundColors.length - 1
      }
      if (activeIndex !== activeIndexRef.current) {
        activeIndexRef.current = activeIndex
        // Footer's own background is unavoidably solid — it's a shared
        // component used on every page, not part of this crossfade — so
        // unlike every earlier transition (which fades into another
        // transparent, backdrop-driven section), this last one fades into
        // a hard wall. The crossfade is time-based, not scroll-linked, so a
        // fast enough scroll (or an instant jump straight to the bottom)
        // can reach that wall before the ~1s fade finishes, showing
        // whatever color it was mid-fade through jammed up against solid
        // black. Once Footer is imminent, skip the animation for this one
        // write and land directly on the final color — at that scroll
        // speed the cut itself is imperceptible, and it guarantees Footer
        // is never seen against anything but solid black.
        const isFinalStep = activeIndex === backgroundColors.length - 1
        const footer = isFinalStep ? document.querySelector('footer') : null
        const skipAnimation = footer ? footer.getBoundingClientRect().top <= window.innerHeight : false
        if (backdropRef.current) {
          if (skipAnimation) backdropRef.current.style.transitionDuration = '0s'
          backdropRef.current.style.backgroundColor = backgroundColors[activeIndex]
          if (skipAnimation) {
            // Force the browser to commit the instant write before restoring
            // the normal duration, so a later reverse-scroll transition
            // still eases instead of also snapping.
            void backdropRef.current.offsetHeight
            backdropRef.current.style.transitionDuration = ''
          }
        }
        if (containerRef.current) containerRef.current.style.setProperty('--film-text-color', textColors[activeIndex])
        // The fixed header follows the same step: dark ink over a light
        // backdrop (text color is dark), cream otherwise.
        setHeaderTone(textColors[activeIndex], backgroundColors[activeIndex])
      }
    }
    setHeaderTone(textColors[0], backgroundColors[0])
    recomputeActiveColor()

    const observer = new IntersectionObserver(recomputeActiveColor)
    thumbnailRefs.current.forEach((thumb) => thumb && observer.observe(thumb))

    // Thumbnail positions also shift whenever the page's total layout does
    // without a resize (async poster loads, font swaps), which
    // IntersectionObserver won't catch on its own since nothing crossed the
    // watched line — it just moved. Re-run the same check on any such shift.
    const resizeObserver = new ResizeObserver(recomputeActiveColor)
    resizeObserver.observe(document.body)

    // Belt and suspenders: a plain scroll listener alongside the observer
    // above. IntersectionObserver is the primary mechanism (see file-level
    // comment), but its callback can be batched/deferred in ways a direct
    // scroll listener isn't, so keep both watching.
    window.addEventListener('scroll', recomputeActiveColor, { passive: true })
    window.addEventListener('resize', recomputeActiveColor)

    // Final safety net: browsers vary in how aggressively they defer/batch
    // scroll, resize, and intersection callbacks (backgrounded tabs, some
    // embedded/webview contexts). A cheap poll — a handful of
    // getBoundingClientRect() reads, four times a second — guarantees the
    // backdrop eventually catches up to the real scroll position even if
    // every event-driven trigger above happens to get missed or delayed.
    const heartbeat = setInterval(recomputeActiveColor, 250)

    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      clearInterval(heartbeat)
      window.removeEventListener('scroll', recomputeActiveColor)
      window.removeEventListener('resize', recomputeActiveColor)
      document.documentElement.removeAttribute('data-header-tone')
      document.documentElement.style.removeProperty('--header-bg')
    }
  }, [backgroundColors, textColors])

  function setThumbnailRef(index) {
    return (el) => {
      thumbnailRefs.current[index] = el
    }
  }

  return { backdropRef, containerRef, setThumbnailRef }
}

// Every section is padding-driven, not a fixed minHeight: 120px from the
// section's own top edge to the thumbnail, 170px from the thumbnail's bottom
// back to the section's edge — verified against Figma's Bluebelles/Saudade/
// Playful Again blocks (each is exactly thumbnail height + 120 + 170 tall).
function FilmSection({ title, description, director, imageSide, video, vimeo, poster, overlay, isFirst, isLast, thumbnailRef }) {
  const textRight = imageSide === 'left'
  return (
    <section
      // The vertical space around each project steps down from the desktop
      // original (120px above / 170px below the thumbnail): 5% less at 1200px
      // easing to 15% less at 1024px (114 / 161.5 -> 102 / 144.5), then 20% less
      // at 1023px and below (96 / 136), easing from 875px down to 430px to 30%
      // less (84 / 119), which it keeps below 430px.
      className={`relative flex w-full items-start px-[32px] max-[430px]:px-[24px] lg:max-[1318px]:px-[clamp(77px,calc(11.71vw_-_42.9px),8.33%)] min-[1319px]:px-[clamp(75px,calc(110px_-_0.2893_*_(100vw_-_1319px)),110px)] ${
        // Space below a project. Between projects it is 20 percent tighter than the original
        // (170 -> 136 on desktop, all breakpoints scaled the same), then 5% more on 2026-12-03
        // (136 -> 129.2; the top padding too, 96 -> 91.2); the last project
        // keeps the original distance to the footer.
        isLast ? 'pb-[clamp(119px,calc(119px_+_(100vw_-_430px)_*_0.0382),136px)] max-[430px]:pb-[72.35px] lg:max-[1201px]:pb-[clamp(144.5px,calc(144.5px_+_(100vw_-_1024px)_*_0.09659),161.5px)] min-[1201px]:pb-[170px]' : 'pb-[clamp(90.44px,calc(90.44px_+_(100vw_-_430px)_*_0.029032),103.36px)] max-[430px]:pb-[54.986px] lg:max-[1201px]:pb-[clamp(98.84px,calc(98.84px_+_(100vw_-_1024px)_*_0.066066),110.47px)] min-[1201px]:pb-[116.28px]'
      } ${
        // Header is position:absolute (overlays content, doesn't push it down —
        // see Header.jsx), and renders ~153px tall. Without compensating, the
        // first section's normal 120px top padding starts *underneath* it.
        // Same fix About/Contact already apply to their own first section.
        isFirst
          ? 'pt-[197.7px] max-[430px]:pt-[168.6px] lg:pt-[213.54px]'
          : 'max-[430px]:pt-[38.817px] pt-[clamp(63.84px,calc(63.84px_+_(100vw_-_430px)_*_0.020501),72.96px)] lg:max-[1201px]:pt-[clamp(69.77px,calc(69.77px_+_(100vw_-_1024px)_*_0.046632),77.98px)] min-[1201px]:pt-[82.08px]'
      }`}
    >
      {overlay}
      {/* Below 877px (Figma "Films / Tablet / V12", node 1780:2239) the credits
          drop under the paragraph: 30px baseline-to-bar, then 60px to the
          thumbnail. Between 1024px and ~1270px the text column stays ~370-380px (368 at
          1270 easing to 380 at 1024) and the thumbnail shrinks (600px at 1270
          -> 422px at 1024, same 600:337 ratio, per Figma "Films / Desktop /
          V7"). justify-between pins the thumbnail
          to its outer edge, so it scales toward its outer top corner —
          top-right for right-side thumbnails, top-left for left-side ones —
          and the gap between it and the text absorbs the difference. */}
      <div
        className={`mx-auto flex w-full max-w-[1200px] min-[1319px]:max-w-[1290px] flex-col items-center gap-[73.9px] max-[876px]:gap-[71.4px] max-[430px]:gap-[28.92px] lg:items-start lg:justify-between lg:gap-[60px] ${
          imageSide === 'left' ? 'lg:flex-row' : 'lg:flex-row-reverse'
        }`}
      >
        <div
          ref={thumbnailRef}
          className="order-last w-full shrink-0 overflow-hidden rounded-[7px] aspect-[959/450] max-w-[959px] lg:order-none lg:aspect-[600/337] lg:max-[1318px]:max-w-[600px] lg:rounded-[15px] lg:max-[1318px]:w-[clamp(422px,calc(72.36vw_-_318.9px),600px)] min-[1319px]:max-w-[720px] min-[1319px]:w-[clamp(600px,calc(600px_+_0.9917_*_(100vw_-_1319px)),720px)]"
        >
          <VideoThumbnail src={video} vimeo={vimeo} poster={poster} title={title} className="size-full" />
        </div>
        <div
          className={`grid w-full items-start grid-cols-[minmax(0,594px)_minmax(203px,auto)] max-[876px]:grid-cols-[minmax(0,594px)] justify-between gap-x-[67.9px] lg:block lg:items-stretch lg:max-[1318px]:w-[clamp(368px,max(calc(428.3px_-_4.715vw),calc(83.34vw_-_690px)),510px)] min-[1319px]:w-[clamp(409px,calc(409px_+_0.3388_*_(100vw_-_1319px)),450px)] lg:flex-none ${textRight ? 'lg:text-right' : 'text-left'}`}
        >
          <h2
            className="col-span-2 max-[876px]:col-span-1 font-gambarino text-[34.729px] max-[430px]:text-[31px] lg:text-[37.706px] leading-[1.4] lg:leading-[1.15] transition-[color] duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
            style={{ color: 'var(--film-text-color)' }}
          >
            {title}
          </h2>
          <p
            className={`mt-[12.5px] max-[430px]:mt-[10.26px] lg:mt-[12.75px] lg:max-w-[520px] ${textRight ? 'lg:ml-auto' : ''} font-space-grotesk text-lg max-[430px]:text-[16.15px] leading-[1.4] lg:leading-[1.3] font-[450] max-[430px]:font-[450] transition-[color] duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)]`}
            style={{ color: 'var(--film-text-color)' }}
          >
            {description}
          </p>
          <div
            data-film-credits
            className={`mt-[19px] max-[876px]:mt-[12.5px] max-[430px]:mt-[10.26px] flex items-start gap-[8.5px] lg:mt-[30.1px] lg:w-fit lg:items-center lg:gap-2.5 ${textRight ? 'lg:ml-auto lg:flex-row-reverse' : ''}`}
          >
            <div
              className="h-[65px] max-[430px]:h-[41.9px] max-[430px]:mt-[3.3px] w-[1.5px] shrink-0 lg:h-[70px] transition-[background-color] duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
              style={{ backgroundColor: 'var(--film-text-color)' }}
            />
            <div
              className="mt-[0.5px] whitespace-nowrap font-space-grotesk lg:whitespace-normal text-[15px] max-[430px]:text-[11.97px] max-[430px]:mt-0 lg:mt-0 leading-[1.4] font-medium transition-[color] duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
              style={{ color: 'var(--film-text-color)' }}
            >
              <p>Directed by {director}</p>
              {CREDIT_LINES.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Films() {
  const { backdropRef, containerRef, setThumbnailRef } = useScrollColorWash(BACKGROUND_STEPS, TEXT_STEPS)

  return (
    <div ref={containerRef} className="relative w-full" style={{ '--film-text-color': TEXT_STEPS[0] }}>
      {/* The fixed layer itself has no background (iOS 26 Safari tints its status bar and
          toolbar with the background of fixed elements at the screen edges); the color lives
          on the absolute child. Previous version: backups/Films.before-tint-wrapper.jsx */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 max-lg:inset-y-[6px]">
        <div
          ref={backdropRef}
          className="absolute inset-0 transition-[background-color] duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
          style={{ backgroundColor: BACKGROUND_STEPS[0] }}
        />
      </div>

      {FILMS.map((film, i) => (
        <FilmSection key={film.title} {...film} isFirst={i === 0} isLast={i === FILMS.length - 1} thumbnailRef={setThumbnailRef(i)} />
      ))}

      {/* Transparent, same as every section above — lets the animated
          backdrop show through. This has to stay transparent: the crossfade
          is a time-based CSS transition, not scroll-linked, so if the user
          scrolls past the trigger point faster than the ~1s fade completes,
          the backdrop is still mid-transition by the time this spacer
          scrolls into view. A solid color here (tried once, reverted) can't
          reflect that in-progress state — it just snaps straight to black,
          which reads as a hard-edged division exactly where every other
          transition on this page stays smooth. Showing the real, currently-
          interpolating backdrop color is what keeps it seamless. */}
      <div className="h-0 max-[430px]:h-[2.62px] lg:h-[30px]" />

      <Footer />

      <Header activePage="films" />
    </div>
  )
}
