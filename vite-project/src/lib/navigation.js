// KEEP IN SYNC with --nav-height (4rem) in src/index.css.
export const NAV_HEIGHT_PX = 64
export const HIDE_MIN_DELTA = 8 // px of travel in one direction before the bar hides or shows
export const SCROLLED_AT = 8 // px; above this the bar gets its solid background
export const PIN_IDLE_MS = 250 // pin ends after this long without a scroll event
export const PIN_MAX_MS = 2000 // pin never lasts longer than this

/** Items whose id is in sectionIds, in navItems order. Never mutates. Non-array sectionIds gives []. */
export function getNavItems(items, sectionIds) {
  if (!Array.isArray(items) || !Array.isArray(sectionIds)) return []
  const ids = new Set(sectionIds)
  return items.filter((item) => ids.has(item.id))
}

/**
 * Pure hide/show decision. state = { hidden: boolean, anchorY: number }, y = current scrollY.
 * - y <= threshold                → { hidden: false, anchorY: y }
 * - y - anchorY >= minDelta       → { hidden: true,  anchorY: y }
 * - anchorY - y >= minDelta       → { hidden: false, anchorY: y }
 * - otherwise                     → state unchanged (same hidden, same anchorY)
 * `anchorY` only moves when a decision is made, so slow 1–4px scroll steps still add up.
 */
export function nextHideState(state, y, { threshold = NAV_HEIGHT_PX, minDelta = HIDE_MIN_DELTA } = {}) {
  if (y <= threshold) return { hidden: false, anchorY: y }
  if (y - state.anchorY >= minDelta) return { hidden: true, anchorY: y }
  if (state.anchorY - y >= minDelta) return { hidden: false, anchorY: y }
  return { hidden: state.hidden, anchorY: state.anchorY }
}
