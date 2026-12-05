import { motion, useReducedMotion } from 'motion/react'
import { floatLoop } from '../../lib/motion.js'

// The blob outline. objectBoundingBox units (0–1). Every point stays within 0.5 of the
// centre, so the rotating clip never uncovers the corners of the counter-rotating photo.
// To change the shape, edit this path only (keep that constraint).
const BLOB_PATH =
  'M0.97,0.5 C0.97,0.668 0.84,0.789 0.71,0.864 C0.58,0.939 0.412,0.98 0.27,0.898 C0.128,0.816 0.07,0.654 0.07,0.5 C0.07,0.346 0.12,0.177 0.265,0.093 C0.41,0.009 0.578,0.072 0.705,0.145 C0.832,0.218 0.97,0.332 0.97,0.5 Z'

const CLIP_ID = 'hero-blob'
const clip = { clipPath: `url(#${CLIP_ID})` }

const frameLoop = { animate: { rotate: [0, 90] }, transition: floatLoop(18) }
const imageLoop = { animate: { rotate: [0, -90] }, transition: floatLoop(18) }
const haloLoop = { animate: { rotate: [0, -60], scale: [1, 1.04] }, transition: floatLoop(14) }

/** Photo cut into a slowly turning organic blob, on a blue-to-teal halo. */
function BlobPortrait({ src = null, alt, initials, fallbackLabel, className = '' }) {
  const reduce = useReducedMotion() ?? false
  const loop = (props) => (reduce ? {} : props)

  return (
    <div
      data-testid="hero-portrait"
      data-animated={String(!reduce)}
      className={['relative aspect-square', className].filter(Boolean).join(' ')}
    >
      <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
        <defs>
          <clipPath id={CLIP_ID} clipPathUnits="objectBoundingBox">
            <path d={BLOB_PATH} />
          </clipPath>
        </defs>
      </svg>

      {/* Glow (static) */}
      <div
        aria-hidden="true"
        className="absolute -inset-[12%] rounded-full bg-linear-to-br from-primary-500/35 to-accent-400/35 blur-3xl dark:from-primary-500/30 dark:to-accent-400/25"
      />

      {/* Halo */}
      <motion.div
        aria-hidden="true"
        className="absolute -inset-[5%] bg-linear-to-br from-primary-500 via-primary-400 to-accent-400 opacity-90 dark:opacity-80"
        style={clip}
        {...loop(haloLoop)}
      />

      {/* Frame: the outline turns, the image layer turns back so the photo stays upright */}
      <motion.div className="absolute inset-0 overflow-hidden bg-surface-raised" style={clip} {...loop(frameLoop)}>
        <motion.div className="absolute inset-0" {...loop(imageLoop)}>
          {src ? (
            <img
              src={src}
              alt={alt}
              width={800}
              height={800}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              draggable={false}
              className="size-full object-cover"
            />
          ) : (
            <div
              role="img"
              aria-label={fallbackLabel}
              className="flex size-full items-center justify-center bg-linear-to-br from-primary-100 to-accent-100 dark:from-primary-900 dark:to-accent-900"
            >
              <span
                aria-hidden="true"
                className="font-display text-6xl font-semibold tracking-tight text-primary-700 dark:text-primary-200"
              >
                {initials}
              </span>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  )
}

export default BlobPortrait
