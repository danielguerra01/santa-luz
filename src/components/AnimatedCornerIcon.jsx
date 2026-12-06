import { motion } from 'motion/react'

import iconHombreV0 from '../assets/icon-hombre-v0.svg'
import iconHombreV1 from '../assets/icon-hombre-v1.svg'
import iconHombreV2 from '../assets/icon-hombre-v2.svg'
import figureVector0 from '../assets/figure-vector-0.svg'
import figureVector1 from '../assets/figure-vector-1.svg'
import iconVector8 from '../assets/icon-vector8.svg'
import iconIsologoV0 from '../assets/icon-isologo-v0.svg'
import iconIsologoV1 from '../assets/icon-isologo-v1.svg'
import iconIsologoV2 from '../assets/icon-isologo-v2.svg'
import iconIsologoV3 from '../assets/icon-isologo-v3.svg'
import iconStlV0 from '../assets/icon-stl-v0.svg'
import iconStlV1 from '../assets/icon-stl-v1.svg'
import iconStlV2 from '../assets/icon-stl-v2.svg'
import iconStlV3 from '../assets/icon-stl-v3.svg'
import grainMask from '../assets/grain-mask.svg'
import grainTexture from '../assets/grain-texture-original.svg'

const DURATION = 9
const LOOP = Infinity

// Figma positions each frame with a fixed top-px offset from a 900px-tall
// canvas (e.g. top-[800px]), which only lines up on an exact 1440x900
// viewport. Our page height is fluid (min-h-screen), so instead this group
// is anchored to the real bottom-right corner (right-[24px] bottom-[20px])
// and every frame keeps its exact relative offset/size *within* that group,
// preserving Figma's per-frame jitter without depending on page height.
const FRAMES = [
  {
    id: 'stl-v3',
    position: 'left-[24px] top-[18px] size-20',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.7777, 0.7778, 0.7999, 0.8, 0.911, 0.9111, 0.9332, 0.9333, 1],
    render: () => <img src={iconStlV3} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'stl-v2',
    position: 'left-[24px] top-[18px] size-20',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.7555, 0.7556, 0.7777, 0.7778, 0.8888, 0.8889, 0.911, 0.9111, 1],
    render: () => <img src={iconStlV2} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'stl-v1',
    position: 'left-[24px] top-[18px] size-20',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.7332, 0.7333, 0.7555, 0.7556, 0.8666, 0.8667, 0.8888, 0.8889, 1],
    render: () => <img src={iconStlV1} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'stl-v0',
    position: 'left-[24px] top-[18px] size-20',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0],
    times: [0, 0.6666, 0.6667, 0.7332, 0.7333, 0.7999, 0.8, 0.8666, 0.8667, 0.9332, 0.9333, 0.9999, 1],
    render: () => <img src={iconStlV0} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'isologo-v3',
    position: 'left-[19px] top-[0px] h-[99.274px] w-[93.434px]',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0],
    times: [0, 0.5184, 0.5185, 0.5555, 0.5556, 1],
    render: () => <img src={iconIsologoV3} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'isologo-v2',
    position: 'left-[1px] top-[11px] h-[113.708px] w-[106.88px]',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0],
    x: [0, 0, 3, 3, 0, 0],
    y: [0, 0, -5, -5, 0, 0],
    times: [0, 0.4814, 0.4815, 0.5184, 0.5185, 1],
    render: () => <img src={iconIsologoV2} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'isologo-v1',
    position: 'left-[0px] top-[2px] h-[111.691px] w-[113.56px] flex items-center justify-center',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0],
    y: [0, 0, -5, -5, 0, 0],
    times: [0, 0.4443, 0.4444, 0.4814, 0.4815, 1],
    render: () => (
      <div className="rotate-60">
        <img src={iconIsologoV1} alt="" className="h-[85px] w-[79.895px] max-w-none" />
      </div>
    ),
  },
  {
    id: 'isologo-v0',
    position: 'left-[24px] top-[13px] h-[85px] w-[79.895px]',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.3332, 0.3333, 0.4443, 0.4444, 0.5555, 0.5556, 0.6666, 0.6667, 1],
    render: () => <img src={iconIsologoV0} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'hombre-v3',
    position: 'left-[29px] top-[17px] size-20',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.111, 0.1111, 0.1332, 0.1333, 0.2443, 0.2444, 0.2666, 0.2667, 1],
    render: () => (
      <div className="relative size-full">
        <div className="absolute inset-[23.91%_24.57%_-0.03%_24.53%]">
          <img src={figureVector0} alt="" className="absolute inset-0 size-full max-w-none" />
        </div>
        <div className="absolute inset-[59.61%_56.92%_40.27%_43.03%]">
          <img src={figureVector1} alt="" className="absolute inset-0 size-full max-w-none" />
        </div>
        <div className="absolute inset-[-1.87%_28.29%_65.81%_33.82%] flex items-center justify-center">
          <img src={iconVector8} alt="" className="w-6 rotate-[-75deg]" />
        </div>
      </div>
    ),
  },
  {
    id: 'hombre-v2',
    position: 'left-[28px] top-[16px] size-20',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.0888, 0.0889, 0.111, 0.1111, 0.2221, 0.2222, 0.2443, 0.2444, 1],
    render: () => <img src={iconHombreV2} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'hombre-v1',
    position: 'left-[26px] top-[17px] size-20',
    initial: 0,
    opacity: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.0666, 0.0667, 0.0888, 0.0889, 0.1999, 0.2, 0.2221, 0.2222, 1],
    render: () => <img src={iconHombreV1} alt="" className="size-full max-w-none" />,
  },
  {
    id: 'hombre-v0',
    position: 'left-[27px] top-[18px] size-20',
    initial: 1,
    opacity: [1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
    times: [0, 0.0666, 0.0667, 0.1332, 0.1333, 0.1999, 0.2, 0.2666, 0.2667, 0.3332, 0.3333, 1],
    render: () => <img src={iconHombreV0} alt="" className="size-full max-w-none" />,
  },
]

const GRANO_X = [0, 0, -48, -48, -96, -96, -24, -24, 0, 0, -48, -48, -96, -96, -24, -24, 0, 0, -48, -48, -96, -96, -24, -24, 0, 0, -48, -48, -96, -96, -24, -24, 0, 0, -48, -48, -96, -96, -24, -24, 0, 0, -48, -48, -96, -96]
const GRANO_Y = [0, 0, -24, -24, -48, -48, -36, -36, 0, 0, -24, -24, -48, -48, -36, -36, 0, 0, -24, -24, -48, -48, -36, -36, 0, 0, -24, -24, -48, -48, -36, -36, 0, 0, -24, -24, -48, -48, -36, -36, 0, 0, -24, -24, -48, -48]
const GRANO_TIMES = [0, 0.0666, 0.0667, 0.0888, 0.0889, 0.111, 0.1111, 0.1332, 0.1333, 0.1999, 0.2, 0.2221, 0.2222, 0.2443, 0.2444, 0.2666, 0.2667, 0.3332, 0.3333, 0.4443, 0.4444, 0.4814, 0.4815, 0.5184, 0.5185, 0.5555, 0.5556, 0.6666, 0.6667, 0.7332, 0.7333, 0.7555, 0.7556, 0.7777, 0.7778, 0.7999, 0.8, 0.8666, 0.8667, 0.8888, 0.8889, 0.911, 0.9111, 0.9332, 0.9333, 1]

// Grain mask box, relative to the same group (see FRAMES comment above).
// grainOffsetY nudges just the grain layer down (in this component's base,
// pre-scale coordinate space) — used by the Films page interstitial, whose
// grain was moved 5px down in Figma independent of the rest of the icon set.
function GrainOverlay({ grainOffsetY = 0 }) {
  return (
    <motion.div
      className="absolute left-[4px] overflow-hidden"
      style={{
        top: grainOffsetY,
        maskImage: `url("${grainMask}")`,
        maskSize: '100% 100%',
        maskRepeat: 'no-repeat',
      }}
      initial={{ width: 158, height: 158 }}
      animate={{ width: [158, 108, 108], height: [158, 108, 108] }}
      transition={{
        width: { duration: DURATION, times: [0, 0.0333, 1], ease: ['easeOut', 'linear'], repeat: LOOP },
        height: { duration: DURATION, times: [0, 0.0333, 1], ease: ['easeOut', 'linear'], repeat: LOOP },
      }}
    >
      {/* Real texture is 1706.6667x1066.6667 natively; scaled down and
          cropped to a pleasant patch, then nudged by the same jitter as
          Figma's original x/y keyframes. Transparent gaps let the video
          behind show through, same mechanism as in Figma. */}
      <motion.img
        src={grainTexture}
        alt=""
        className="absolute max-w-none"
        style={{ width: 600, height: 375, left: -233, top: -114 }}
        initial={{ x: 0, y: 0 }}
        animate={{ x: GRANO_X, y: GRANO_Y }}
        transition={{
          x: { duration: DURATION, times: GRANO_TIMES, ease: 'linear', repeat: LOOP },
          y: { duration: DURATION, times: GRANO_TIMES, ease: 'linear', repeat: LOOP },
        }}
      />
    </motion.div>
  )
}

const BASE_WIDTH = 113.56
const BASE_HEIGHT = 124.708

export default function AnimatedCornerIcon({
  className = 'absolute right-[21px] max-[430px]:right-[calc(21px-3.54vw)] bottom-[6px] max-[430px]:bottom-[calc(11.1px-1.25vh)]',
  scale = 1,
  grainOffsetY = 0,
}) {
  return (
    <div
      // Below `lg` (1024px) — the same breakpoint where Header swaps to the
      // hamburger layout — the whole animated group (all logo frames + grain)
      // shrinks 15%, anchored to the bottom-right corner it's already
      // positioned against. On iPhone (<= 430px) it shrinks another 15%
      // (0.85 x 0.85 = 0.7225); the right/bottom offsets above are adjusted so
      // the figure itself stays at the same spot in the corner.
      className={`origin-bottom-right scale-[0.85] max-[430px]:scale-[0.7225] lg:scale-100 ${className}`}
      style={{ width: BASE_WIDTH * scale, height: BASE_HEIGHT * scale }}
    >
      <div
        className="relative"
        style={{
          width: BASE_WIDTH,
          height: BASE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <GrainOverlay grainOffsetY={grainOffsetY} />
        {FRAMES.map(({ id, position, initial, opacity, x, y, times, render }) => (
          <motion.div
            key={id}
            className={`absolute ${position}`}
            initial={{ opacity: initial, x: x?.[0] ?? 0, y: y?.[0] ?? 0 }}
            animate={{ opacity, ...(x && { x }), ...(y && { y }) }}
            transition={{
              opacity: { duration: DURATION, times, ease: 'linear', repeat: LOOP },
              ...(x && { x: { duration: DURATION, times, ease: 'linear', repeat: LOOP } }),
              ...(y && { y: { duration: DURATION, times, ease: 'linear', repeat: LOOP } }),
            }}
          >
            {/* iPhone (<= 430px): only the STL and Isologo frames are drawn
                10% smaller (around their own center); the man frames keep their size. */}
            {id.startsWith('hombre') ? (
              render()
            ) : (
              <div className="flex size-full items-center justify-center max-[430px]:scale-90">{render()}</div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
