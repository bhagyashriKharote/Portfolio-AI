import { motion } from 'motion/react'
import { ease } from '../../lib/motion.js'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-sans font-semibold leading-none whitespace-nowrap select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:focus-visible:outline-primary-400 disabled:opacity-50 disabled:pointer-events-none'

const sizes = {
  md: 'h-11 px-5 text-[0.9375rem]',
  lg: 'h-12 px-6 text-base',
}

const variants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 shadow-[0_1px_0_rgb(255_255_255/0.15)_inset]',
  secondary:
    'bg-surface-raised text-fg border border-border hover:border-primary-600/60 hover:text-primary-700 dark:hover:border-primary-400/60 dark:hover:text-primary-300',
}

const hover = { y: -2 }
const tap = { scale: 0.97 }

/**
 * Button or link with a small lift on hover and a press on tap.
 * Renders <a> when `href` is set, otherwise <button>.
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  type = 'button',
  download,
  external = false,
  icon: Icon,
  iconPosition = 'start',
  className = '',
  ...rest
}) {
  const classes = [base, sizes[size] ?? sizes.md, variants[variant] ?? variants.primary, className]
    .filter(Boolean)
    .join(' ')

  const iconEl = Icon ? <Icon aria-hidden="true" focusable="false" className="size-[1.125em] shrink-0" /> : null
  const content = (
    <>
      {iconPosition === 'start' && iconEl}
      {children}
      {iconPosition === 'end' && iconEl}
    </>
  )

  const shared = {
    'data-variant': variant,
    className: classes,
    whileHover: hover,
    whileTap: tap,
    transition: ease.spring,
  }

  if (href) {
    const downloadAttr = download === true ? '' : typeof download === 'string' ? download : undefined
    return (
      <motion.a
        href={href}
        download={downloadAttr}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...shared}
        {...rest}
      >
        {content}
      </motion.a>
    )
  }

  return (
    <motion.button type={type} {...shared} {...rest}>
      {content}
    </motion.button>
  )
}

export default Button
