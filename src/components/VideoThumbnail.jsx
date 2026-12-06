import { useEffect, useState } from 'react'
import buttonWatch from '../assets/button-watch.svg'

function WatchButton({ className = '' }) {
  return (
    <div className={`relative flex h-[66px] w-[130px] items-center justify-center ${className}`}>
      <img src={buttonWatch} alt="" className="absolute inset-0 size-full" />
      <span className="relative font-space-grotesk text-lg font-medium whitespace-nowrap text-[#fff6e7]">
        WATCH
      </span>
    </div>
  )
}

// A Vimeo id (or a full vimeo.com link) is accepted; it is turned into the player URL.
// dnt=1 keeps Vimeo from tracking visitors; autoplay starts it as soon as the lightbox opens.
function vimeoSrc(value) {
  const raw = String(value).trim()
  const match = raw.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i)
  const id = match ? match[1] : raw.match(/^\d+$/) ? raw : null
  if (!id) return null
  const hash = match && match[2] ? `&h=${match[2]}` : ''
  return `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0&dnt=1${hash}`
}

function VideoModal({ src, vimeo, poster, title, onClose }) {
  const vimeoUrl = vimeo ? vimeoSrc(vimeo) : null
  useEffect(() => {
    const onKeyDown = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4b2323]/95 p-6"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close video"
        className="absolute top-6 right-6 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#fff6e7] opacity-75 transition-opacity hover:opacity-100"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6">
          <path
            d="M5 5L19 19M19 5L5 19"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
      {vimeoUrl ? (
        <iframe
          src={vimeoUrl}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="aspect-video w-[min(100%,calc(85vh*16/9))] shrink-0 border-0"
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <video
          src={src}
          poster={poster}
          controls
          autoPlay
          playsInline
          className="max-h-[85vh] max-w-full shrink-0"
          onClick={(e) => e.stopPropagation()}
          aria-label={title}
        />
      )}
    </div>
  )
}

export default function VideoThumbnail({ src, vimeo, poster, title, className = '', style }) {
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(false)

  // 2026-12-03: for now every film shows only its still (no WATCH hover, no player),
  // José included. Set SHOW_PLAYER to true to bring the WATCH hover + Vimeo/video
  // lightbox back. Previous behaviour: backups/VideoThumbnail.before-static-without-vimeo.jsx
  const SHOW_PLAYER = false
  if (!SHOW_PLAYER) {
    return (
      <div className={`relative block overflow-hidden ${className}`} style={style}>
        <img src={poster} alt={`${title} still`} className="size-full object-cover" />
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={`Play ${title} teaser`}
        className={`relative block cursor-pointer overflow-hidden ${className}`}
        style={style}
      >
        <img src={poster} alt={`${title} teaser thumbnail`} className="size-full object-cover" />
        <div
          className={`absolute inset-0 flex items-center justify-center transition-colors duration-200 ${
            hovered ? 'bg-[#4b2323]/85' : 'bg-transparent'
          }`}
        >
          <WatchButton
            className={`transition-[opacity,transform] duration-200 ${
              hovered ? 'scale-110 opacity-100' : 'scale-100 opacity-0'
            }`}
          />
        </div>
      </button>
      {open && (
        <VideoModal src={src} vimeo={vimeo} poster={poster} title={title} onClose={() => setOpen(false)} />
      )}
    </>
  )
}
