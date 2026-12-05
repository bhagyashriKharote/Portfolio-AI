import { motion } from 'motion/react'
import defaultAbout from '../data/about.js'
import defaultProfile from '../data/profile.js'
import { fadeIn, fadeUp, revealViewport, scaleIn, stagger } from '../lib/motion.js'
import SectionHeading from '../components/ui/SectionHeading.jsx'

// Resolve each stat's display value. Values with a `source` are read from the profile
// at render time (never copied into about.js). Empty values drop the tile.
const resolveStats = (stats, profile) =>
  stats.flatMap((stat) => {
    const raw = stat.source ? profile[stat.source] : stat.value
    if (raw === undefined || raw === null || String(raw).trim() === '') return []
    return [{ id: stat.id, label: stat.label, kind: stat.kind ?? 'number', value: `${raw}${stat.suffix ?? ''}` }]
  })

// One Fiori-Launchpad-style KPI tile: label on top, value bottom-left. Not interactive.
function FactTile({ id, label, value, kind = 'number' }) {
  const isText = kind === 'text'
  return (
    <motion.div
      data-testid="about-fact"
      data-stat-id={id}
      data-kind={kind}
      variants={scaleIn}
      className={`flex min-h-28 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface-raised p-4 shadow-raised sm:p-5 ${
        isText ? 'col-span-2 sm:col-span-1 md:col-span-2' : ''
      }`}
    >
      <dt className="text-sm font-medium text-fg-muted">{label}</dt>
      <dd
        className={
          isText
            ? 'font-display text-xl font-semibold tracking-[-0.01em] text-fg'
            : 'font-display text-4xl font-semibold tracking-[-0.03em] text-primary-700 dark:text-primary-300'
        }
      >
        {value}
      </dd>
    </motion.div>
  )
}

function About({ about = defaultAbout, profile = defaultProfile }) {
  const { heading, bio, stats, focusAreas, labels } = about
  const currently = about.currently ?? ''
  const resolvedStats = resolveStats(stats, profile)

  return (
    <section id="about" aria-labelledby="about-heading" className="relative">
      <div data-testid="about-divider" aria-hidden="true" className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-8">
        <div className="h-px bg-border" />
      </div>

      <motion.div
        data-testid="about-reveal"
        variants={stagger()}
        initial="hidden"
        whileInView="show"
        viewport={revealViewport}
        className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-y-10 px-5 py-20 sm:px-8 md:grid-cols-12 md:gap-x-10 md:gap-y-14 md:py-28 lg:gap-x-16 lg:px-8"
      >
        <SectionHeading
          id="about-heading"
          eyebrow={heading.eyebrow}
          title={heading.title}
          intro={heading.intro}
          className="md:col-span-12"
        />

        <div className="md:col-span-7">
          {bio.map((paragraph, i) => (
            <motion.p
              key={i}
              variants={fadeUp}
              className={
                i === 0
                  ? 'max-w-[38rem] text-lg/[1.65] text-pretty text-fg sm:text-xl/[1.6]'
                  : 'mt-5 max-w-[38rem] text-[1.0625rem]/[1.7] text-pretty text-fg-muted'
              }
            >
              {paragraph}
            </motion.p>
          ))}
          {currently.trim() && (
            <motion.p
              data-testid="about-currently"
              variants={fadeUp}
              className="mt-8 flex max-w-[38rem] items-start gap-3 text-[0.9375rem]/6 font-medium text-fg"
            >
              <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-accent-500" />
              <span>{currently}</span>
            </motion.p>
          )}
        </div>

        <div className="space-y-10 md:col-span-5">
          <div>
            <h3 id="about-facts-heading" className="sr-only">
              {labels.facts}
            </h3>
            <motion.dl
              variants={stagger(0.08)}
              aria-labelledby="about-facts-heading"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-2"
            >
              {resolvedStats.map((stat) => (
                <FactTile key={stat.id} id={stat.id} label={stat.label} value={stat.value} kind={stat.kind} />
              ))}
            </motion.dl>
          </div>

          <motion.div variants={stagger(0.04)}>
            <motion.h3
              id="about-focus-heading"
              variants={fadeIn}
              className="font-display text-sm font-semibold text-fg-muted"
            >
              {labels.focus}
            </motion.h3>
            <ul aria-labelledby="about-focus-heading" className="mt-3 flex flex-wrap gap-2">
              {focusAreas.map((area) => (
                <motion.li
                  key={area}
                  variants={fadeIn}
                  className="inline-flex h-9 items-center rounded-full border border-primary-600/25 bg-primary-50 px-3.5 text-sm font-medium text-primary-800 dark:border-primary-400/30 dark:bg-primary-950/40 dark:text-primary-200"
                >
                  {area}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

export default About
