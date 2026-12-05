import { navLabels } from '../../data/navigation.js'

/** First focusable element on the page. Rendered outside the header so it never slides away with it. */
function SkipLink({ label = navLabels.skipLink, target = '#main' }) {
  return (
    <a
      href={target}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-surface-raised focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-link focus:shadow-lifted"
    >
      {label}
    </a>
  )
}

export default SkipLink
