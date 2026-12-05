import { FiArrowUp } from 'react-icons/fi'
import defaultProfile from '../../data/profile.js'
import defaultSocials from '../../data/socials.js'
import { navLabels } from '../../data/navigation.js'
import SocialLinks from '../ui/SocialLinks.jsx'

/** Short site footer: copyright, built-with line, socials and a back-to-top link. */
function Footer({ profile = defaultProfile, socials = defaultSocials, labels = navLabels, year }) {
  const shownYear = year ?? new Date().getFullYear()

  return (
    <footer id="site-footer" className="border-t border-border bg-surface-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between md:py-8">
        <div className="space-y-1">
          <p className="text-sm font-medium text-fg">{`© ${shownYear} ${profile.name}`}</p>
          <p className="text-sm text-fg-muted">{labels.builtWith}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <SocialLinks items={socials} label={labels.footerSocials} className="-ml-3 md:ml-0" />
          <a
            href="#home"
            className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-link transition-colors duration-150 hover:bg-primary-600/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:hover:bg-primary-400/10 dark:focus-visible:outline-primary-400"
          >
            <FiArrowUp aria-hidden="true" focusable="false" className="size-4" />
            {labels.backToTop}
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
