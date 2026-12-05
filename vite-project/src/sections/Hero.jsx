import { motion } from 'motion/react'
import { FiDownload } from 'react-icons/fi'
import defaultProfile from '../data/profile.js'
import defaultSocials from '../data/socials.js'
import { fadeUp, heroSequence, photoIn } from '../lib/motion.js'
import Button from '../components/ui/Button.jsx'
import SocialLinks from '../components/ui/SocialLinks.jsx'
import BlobPortrait from '../components/ui/BlobPortrait.jsx'
import HeroBackground from '../components/ui/HeroBackground.jsx'

const getInitials = (name) => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  const first = words[0][0]
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return (first + last).toUpperCase()
}

const getResumeFileName = (name) => `${name.trim().split(/\s+/).join('-')}-Resume.pdf`

function Hero({ profile = defaultProfile, socials = defaultSocials }) {
  const { name, role, pitch, photo, photoAlt, resumeUrl, cta, availability } = profile

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-svh items-center overflow-hidden pt-[var(--nav-height)]"
    >
      <HeroBackground />

      <motion.div
        variants={heroSequence}
        initial="hidden"
        animate="show"
        className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-12 md:gap-x-10 md:py-20 lg:gap-x-16 lg:px-8"
      >
        <div className="md:col-span-7">
          {availability && (
            <motion.p
              variants={fadeUp}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent-600/30 bg-accent-50 px-3 py-1 text-sm font-medium text-accent-800 dark:border-accent-400/30 dark:bg-accent-950/40 dark:text-accent-200"
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-accent-500" />
              {availability}
            </motion.p>
          )}

          <motion.h1
            id="hero-heading"
            variants={fadeUp}
            className="font-display text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-fg sm:text-[3.5rem] lg:text-[4.75rem]"
          >
            {name}
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-4 font-display text-xl font-medium tracking-[-0.01em] text-primary-700 sm:text-2xl lg:mt-5 lg:text-[1.75rem] dark:text-primary-300"
          >
            {role}
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="mt-5 max-w-[36rem] font-sans text-[1.0625rem]/[1.65] text-pretty text-fg-muted sm:text-lg/[1.7] lg:mt-6"
          >
            {pitch}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 lg:mt-10">
            <div className="flex flex-wrap gap-3">
              <Button href="#projects" size="lg" className="basis-full min-[400px]:basis-auto">
                {cta.projects}
              </Button>
              <Button
                href={resumeUrl}
                download={getResumeFileName(name)}
                variant="secondary"
                size="lg"
                icon={FiDownload}
                className="basis-full min-[400px]:basis-auto"
              >
                {cta.resume}
              </Button>
            </div>
            <SocialLinks items={socials} className="mt-6" />
          </motion.div>
        </div>

        <motion.div variants={photoIn} className="order-first md:order-none md:col-span-5 md:w-full">
          <BlobPortrait
            src={photo}
            alt={photoAlt}
            initials={getInitials(name)}
            fallbackLabel={name}
            className="w-44 sm:w-56 md:ml-auto md:w-full md:max-w-[20rem] lg:max-w-[26rem]"
          />
        </motion.div>
      </motion.div>
    </section>
  )
}

export default Hero
