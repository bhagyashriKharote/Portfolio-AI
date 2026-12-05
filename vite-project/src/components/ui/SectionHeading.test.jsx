// docs/specs/about-section.md AC 6-12: SectionHeading.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { motion } from 'motion/react'
import * as mod from './SectionHeading.jsx'
import SectionHeading from './SectionHeading.jsx'
import { stagger } from '../../lib/motion.js'

const FOLLOWS = Node.DOCUMENT_POSITION_FOLLOWING

afterEach(() => {
  vi.restoreAllMocks()
})

const renderRoot = (props) => {
  const { container } = render(<SectionHeading id="x-heading" title="What I work with" {...props} />)
  return container.firstElementChild
}

describe('SectionHeading', () => {
  it('6. renders eyebrow <p>, then the h2 with its id, then the intro <p>', () => {
    renderRoot({ eyebrow: 'Skills', intro: 'Short intro.' })
    const h2s = screen.getAllByRole('heading', { level: 2 })
    expect(h2s).toHaveLength(1)
    const h2 = screen.getByRole('heading', { level: 2, name: 'What I work with' })
    expect(h2).toHaveAttribute('id', 'x-heading')

    const eyebrow = screen.getByText('Skills')
    const intro = screen.getByText('Short intro.')
    expect(eyebrow.tagName).toBe('P')
    expect(intro.tagName).toBe('P')
    expect(eyebrow.compareDocumentPosition(h2) & FOLLOWS).toBeTruthy()
    expect(h2.compareDocumentPosition(intro) & FOLLOWS).toBeTruthy()
  })

  it('7. no eyebrow / no intro renders only what is present', () => {
    for (const eyebrow of [undefined, '']) {
      const root = renderRoot({ eyebrow, intro: 'Intro text' })
      expect(root.querySelectorAll('p')).toHaveLength(1)
      expect(root.children).toHaveLength(2)
      expect(root.children[0].tagName).toBe('H2')
      expect(root.children[1]).toHaveTextContent('Intro text')
      cleanup()
    }
    for (const intro of [undefined, '', null]) {
      const root = renderRoot({ eyebrow: 'Skills', intro })
      expect(root.children).toHaveLength(2)
      expect(root.children[0]).toHaveTextContent('Skills')
      expect(root.children[1].tagName).toBe('H2')
      cleanup()
    }
    const bare = renderRoot({})
    expect(bare.children).toHaveLength(1)
    expect(bare.children[0].tagName).toBe('H2')
    expect(bare.textContent).not.toMatch(/null|undefined/)
  })

  it('8. alignment: left by default, center when asked, left for unknown values', () => {
    let root = renderRoot({})
    expect(root).toHaveAttribute('data-align', 'left')
    expect(root).toHaveClass('text-left')
    expect(root).not.toHaveClass('text-center')
    cleanup()

    root = renderRoot({ align: 'center' })
    expect(root).toHaveAttribute('data-align', 'center')
    expect(root).toHaveClass('text-center', 'mx-auto')
    expect(root).not.toHaveClass('text-left')
    cleanup()

    root = renderRoot({ align: 'bogus' })
    expect(root).toHaveAttribute('data-align', 'left')
    expect(root).toHaveClass('text-left')
    expect(root).not.toHaveClass('text-center')
  })

  it('9. className is appended without dropping the alignment class', () => {
    let root = renderRoot({ className: 'md:col-span-12' })
    expect(root).toHaveClass('md:col-span-12', 'text-left')
    cleanup()
    root = renderRoot({ className: 'md:col-span-12', align: 'center' })
    expect(root).toHaveClass('md:col-span-12', 'text-center', 'mx-auto')
  })

  it('10. h2 uses text-h2 + font-display; eyebrow is accent, sentence case, not tracked', () => {
    renderRoot({ eyebrow: 'Skills' })
    const h2 = screen.getByRole('heading', { level: 2 })
    expect(h2).toHaveClass('text-h2', 'font-display')
    const eyebrow = screen.getByText('Skills')
    expect(eyebrow).toHaveClass('text-accent-fg')
    const classes = [...eyebrow.classList]
    expect(classes).not.toContain('uppercase')
    expect(classes).not.toContain('tracking-widest')
    expect(classes.some((c) => c.startsWith('tracking-['))).toBe(false)
  })

  it('11. static on its own; joins the variants of an animating motion ancestor', () => {
    renderRoot({ eyebrow: 'Skills' })
    expect(screen.getByRole('heading', { level: 2 }).style.opacity).not.toBe('0')
    cleanup()

    render(
      <motion.div variants={stagger()} initial="hidden" animate="hidden">
        <SectionHeading id="y-heading" eyebrow="Skills" title="Nested title" />
      </motion.div>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Nested title' }).style.opacity).toBe('0')
  })

  it('12. default export only; renders without console.error', () => {
    expect(Object.keys(mod)).toEqual(['default'])
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    renderRoot({ eyebrow: 'Skills', intro: 'Short intro.', align: 'center', className: 'x' })
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
