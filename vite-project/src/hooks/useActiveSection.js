import { useEffect, useState } from 'react'
import { NAV_HEIGHT_PX } from '../lib/navigation.js'

/**
 * Scroll-spy: returns the id of the section in view, or null when `ids` is empty.
 * The active id is the first id (in `ids` order) whose section crosses the band
 * between the bar and 45% down the viewport. At the page bottom the last id wins.
 */
function useActiveSection(ids) {
  const key = ids.join(',')
  const [active, setActive] = useState(ids[0] ?? null)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const list = key ? key.split(',') : []
    if (list.length === 0) return undefined

    const intersecting = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) intersecting.set(entry.target.id, entry.isIntersecting)
        const first = list.find((id) => intersecting.get(id))
        if (first) setActive(first)
      },
      { rootMargin: `-${NAV_HEIGHT_PX}px 0px -55% 0px`, threshold: 0 },
    )
    for (const id of list) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }

    // A short last section may never reach the band; force it at the page bottom.
    const onScroll = () => {
      const { scrollHeight } = document.documentElement
      if (scrollHeight > window.innerHeight && window.innerHeight + window.scrollY >= scrollHeight - 2) {
        setActive(list[list.length - 1])
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [key])

  if (ids.length === 0) return null
  if (typeof IntersectionObserver === 'undefined') return ids[0]
  // If the id list changed and the stored id is gone, fall back to the first id.
  return ids.includes(active) ? active : ids[0]
}

export default useActiveSection
