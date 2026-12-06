import { useEffect, useState } from 'react'
import Header from '../components/Header'
import AnimatedCornerIcon from '../components/AnimatedCornerIcon'
import HeroCaptions from '../components/HeroCaptions'

// Portrait screens (phones, and iPads held upright) get the vertical cut of the
// loop; landscape and desktop get the horizontal one. It follows rotation.
function usePortrait() {
  const query = '(orientation: portrait)'
  const [portrait, setPortrait] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = (e) => setPortrait(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return portrait
}

export default function Home() {
  const portrait = usePortrait()
  // The <video> element as state, so the captions can follow its playback time.
  const [videoEl, setVideoEl] = useState(null)
  // The landing is a full-bleed video, so whatever shows behind the iPhone
  // status bar and the Safari toolbar should be the site's ink color rather
  // than the default white (same idea as alexisgomez.co). Set on <html>
  // inline and removed on leave, so other pages keep following --header-bg.
  useEffect(() => {
    const root = document.documentElement
    root.style.backgroundColor = '#fff6e7'
    return () => {
      root.style.backgroundColor = ''
    }
  }, [])

  return (
    <div className="relative [--hh:calc(100vh_-_40px)] min-[431px]:[--hh:100svh] min-h-screen max-[430px]:min-h-[calc(100vh-40px)] min-[431px]:min-h-0 min-[431px]:h-[100svh] w-full overflow-hidden bg-[#fff6e7]">
      <div className="absolute inset-0">
        <video
          ref={setVideoEl}
          key={portrait ? 'vertical' : 'horizontal'}
          src={portrait ? '/video/hero-loop-vertical.mp4' : '/video/hero-loop.mp4'}
          poster={portrait ? '/video/hero-poster-vertical.jpg' : '/video/hero-poster.jpg'}
          className="size-full object-cover"
          autoPlay
          loop
          muted
          playsInline
        />
      </div>

      <HeroCaptions video={videoEl} portrait={portrait} />

      <Header activePage="none" />

      <AnimatedCornerIcon />
    </div>
  )
}
