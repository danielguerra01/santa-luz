import { useEffect, useState } from 'react'

// Titles that used to be burned into the landing videos (vertical and horizontal). They are text
// now, so they stay complete and in the same corner on any phone or tablet no
// matter how the video is cropped. Times are seconds into the loop; they line up
// with the shot cuts of "Vertical Website Loop" (found by comparing the old
// version with text against the clean one, accurate to about 0.05s).
const CAPTIONS = [
  { title: 'José and His Bees', place: 'Temecula, California', start: 0, end: 15.33 },
  { title: 'The BlueBelles', place: 'Southern Appalachia', start: 15.33, end: 22.15 },
  { title: 'Comitiva', place: 'Pantanal, Brazil', start: 22.15, end: 33.12 },
  { title: 'Playful Again', place: 'Chattanooga, Tennessee', start: 39.72, end: 44.35 },
]

// 2026-12-06: the vertical video was replaced ("Vertical no text higher weight", 46.1s,
// shorter than the old 49.2s), so its shot cuts moved. These times are the new cuts
// (found by scene detection and checked frame by frame); before this the vertical
// video used the CAPTIONS above (backups/HeroCaptions.before-new-video-times.jsx).
const CAPTIONS_VERTICAL = [
  { title: 'José and His Bees', place: 'Temecula, California', start: 0, end: 12.387 },
  { title: 'The BlueBelles', place: 'Southern Appalachia', start: 12.387, end: 19.102 },
  { title: 'Comitiva', place: 'Pantanal, Brazil', start: 19.102, end: 30.155 },
  { title: 'Playful Again', place: 'Chattanooga, Tennessee', start: 36.745, end: 41.375 },
]

// The title changes this many seconds before the cut, so the (React) update and the fade
// land on the cut itself instead of a few frames after it.
const LEAD = 0.06

// `video` is the <video> element (state, not a ref, so this re-subscribes when
// the video is swapped for the horizontal/vertical one).
export default function HeroCaptions({ video, portrait = true }) {
  const [active, setActive] = useState(0)
  const captions = portrait ? CAPTIONS_VERTICAL : CAPTIONS

  useEffect(() => {
    if (!video) return undefined
    const indexAt = (t) => captions.findIndex((c) => t + LEAD >= c.start && t + LEAD < c.end)
    let stopped = false
    let handle
    const hasFrameCallback = 'requestVideoFrameCallback' in video
    const tick = (_now, meta) => {
      if (stopped) return
      const i = indexAt(meta ? meta.mediaTime : video.currentTime)
      setActive((prev) => (prev === i ? prev : i))
      handle = hasFrameCallback ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
    }
    // Per-frame callbacks are the precise path, but browsers pause them when the
    // page isn't painting; these regular video events keep the text from ever
    // being stuck on the wrong title.
    const sync = () => {
      const i = indexAt(video.currentTime)
      setActive((prev) => (prev === i ? prev : i))
    }
    video.addEventListener('timeupdate', sync)
    video.addEventListener('seeked', sync)
    video.addEventListener('playing', sync)
    tick()
    return () => {
      stopped = true
      video.removeEventListener('timeupdate', sync)
      video.removeEventListener('seeked', sync)
      video.removeEventListener('playing', sync)
      if (hasFrameCallback) video.cancelVideoFrameCallback?.(handle)
      else cancelAnimationFrame(handle)
    }
  }, [video, captions])

  // One unit = one pixel of the video at its own size (1080 wide for the vertical
  // cut, 1920 for the horizontal one), scaled the way object-cover scales it, so
  // the text keeps the proportions it had when it was burned into the video and
  // follows any screen shape (laptops, ultrawide, iPad). --hh is the landing height.
  const u = portrait
    ? 'max(100vw / 1080, var(--hh) / 1920)'
    : 'max(100vw / 1920, var(--hh) / 1080)'
  const titleSize = portrait ? 45.79 : 33.39
  const placeSize = portrait ? 30.2 : 23.78 // 2026-12-07: desktop (horizontal) -5% and one weight lighter
  const wrapperStyle = portrait ? undefined : { bottom: `calc(32.91 * ${u})` }

  return (
    <div
      aria-live="off"
      className={`pointer-events-none absolute z-[5] ${
        portrait
          ? 'left-[21px] bottom-[18px] min-[431px]:left-[2.056vw]'
          : 'left-[calc(2.4675vw_-_0.735px)] lg:left-[16.07px]' // 2026-12-07: left margin +5%, bottom margin -10%
      }`}
      style={wrapperStyle}
    >
      {captions.map((c, i) => (
        <div
          key={c.title}
          aria-hidden={active !== i}
          className={`absolute bottom-0 left-0 whitespace-nowrap text-[#fff6e7] transition-opacity duration-100 ease-linear [text-shadow:0_1px_10px_rgba(0,0,0,0.35)] ${
            active === i ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p
            className="font-gambarino leading-none"
            style={{
              fontSize: `calc(${titleSize} * ${u})`,
              // The burned-in titles read heavier than the serif's single weight;
              // a 0.03em outline matches them.
              WebkitTextStroke: '0.03em currentColor',
            }}
          >
            {c.title}
          </p>
          <p
            className={`font-space-grotesk leading-[1.15] ${portrait ? 'font-[500]' : 'font-[400]'}`}
            style={{ fontSize: `calc(${placeSize} * ${u})`, marginTop: portrait ? '0.11em' : 'calc(-0.152em + 1px)' }}
          >
            {c.place}
          </p>
        </div>
      ))}
    </div>
  )
}
