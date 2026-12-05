import { FaEnvelope, FaGithub, FaLink, FaLinkedin, FaUsers } from 'react-icons/fa'

// Maps the `icon` names used in src/data/socials.js to components.
// All names come from react-icons/fa (foundation decision: no SAP logo glyph).
const icons = { FaLinkedin, FaGithub, FaEnvelope, FaUsers }

const linkClasses =
  'inline-flex size-11 items-center justify-center rounded-full text-fg-muted transition-colors duration-150 hover:bg-primary-600/10 hover:text-primary-700 dark:hover:bg-primary-400/10 dark:hover:text-primary-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:focus-visible:outline-primary-400'

const isExternal = (href) => /^https?:\/\//i.test(href)

/** Row of icon-only social links. Shared by the Hero, Navbar and Footer. */
function SocialLinks({ items, label = 'Social profiles', className = '' }) {
  return (
    <ul aria-label={label} className={['flex items-center gap-1', className].filter(Boolean).join(' ')}>
      {items.map((item) => {
        const Icon = icons[item.icon] ?? FaLink
        const external = isExternal(item.href)
        return (
          <li key={item.id}>
            <a
              href={item.href}
              className={linkClasses}
              aria-label={external ? `${item.label} (opens in a new tab)` : item.label}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <Icon aria-hidden="true" focusable="false" className="size-5" />
            </a>
          </li>
        )
      })}
    </ul>
  )
}

export default SocialLinks
