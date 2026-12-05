import { AnimatePresence, motion } from 'motion/react'
import { FiMoon, FiSun } from 'react-icons/fi'
import { navLabels } from '../../data/navigation.js'
import useTheme from '../../hooks/useTheme.js'
import { iconSwap } from '../../lib/motion.js'

/** Two-state light/dark switch. The icon shows the theme you will switch to. */
function ThemeToggle({ labels = navLabels, className = '' }) {
  const { resolvedTheme, toggleTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const Icon = isDark ? FiSun : FiMoon
  const iconName = isDark ? 'sun' : 'moon'

  return (
    <button
      type="button"
      aria-label={isDark ? labels.toLight : labels.toDark}
      onClick={toggleTheme}
      className={[
        'inline-grid size-11 place-items-center rounded-full text-fg-muted transition-colors duration-150 hover:bg-primary-600/10 hover:text-primary-700 dark:hover:bg-primary-400/10 dark:hover:text-primary-300',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={iconName}
          data-icon={iconName}
          variants={iconSwap}
          initial="hidden"
          animate="show"
          exit="exit"
          className="col-start-1 row-start-1 grid place-items-center"
        >
          <Icon aria-hidden="true" focusable="false" className="size-5" />
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

export default ThemeToggle
