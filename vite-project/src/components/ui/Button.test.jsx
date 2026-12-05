// Button, docs/specs/hero-section.md AC 31-38.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FiDownload } from 'react-icons/fi'
import Button from './Button.jsx'

describe('Button', () => {
  it('31. renders <a> with href when href is set', () => {
    render(<Button href="#projects">Go</Button>)
    const link = screen.getByRole('link', { name: 'Go' })
    expect(link.tagName).toBe('A')
    expect(link).toHaveAttribute('href', '#projects')
  })

  it('31. renders <button type="button"> without href', () => {
    render(<Button>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn.tagName).toBe('BUTTON')
    expect(btn).toHaveAttribute('type', 'button')
  })

  it('32. type="submit" applies to buttons only', () => {
    const { unmount } = render(<Button type="submit">Send</Button>)
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit')
    unmount()
    render(
      <Button href="/x" type="submit">
        Send
      </Button>,
    )
    expect(screen.getByRole('link', { name: 'Send' })).not.toHaveAttribute('type')
  })

  it('33. download={true} renders download=""', () => {
    render(
      <Button href="/r.pdf" download>
        Get
      </Button>,
    )
    expect(screen.getByRole('link', { name: 'Get' })).toHaveAttribute('download', '')
  })

  it('33. download="x.pdf" renders download="x.pdf"', () => {
    render(
      <Button href="/r.pdf" download="x.pdf">
        Get
      </Button>,
    )
    expect(screen.getByRole('link', { name: 'Get' })).toHaveAttribute('download', 'x.pdf')
  })

  it('33. download is ignored without href', () => {
    render(<Button download="x.pdf">Get</Button>)
    expect(screen.getByRole('button', { name: 'Get' })).not.toHaveAttribute('download')
  })

  it('34. external adds target="_blank" rel="noopener noreferrer"', () => {
    render(
      <Button href="https://example.com" external>
        Site
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Site' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('34. without external there is no target or rel', () => {
    render(<Button href="https://example.com">Site</Button>)
    const link = screen.getByRole('link', { name: 'Site' })
    expect(link).not.toHaveAttribute('target')
    expect(link).not.toHaveAttribute('rel')
  })

  it('35. data-variant defaults to primary and reflects secondary', () => {
    render(
      <>
        <Button>One</Button>
        <Button variant="secondary">Two</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('data-variant', 'primary')
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('data-variant', 'secondary')
  })

  it('36. icon renders an aria-hidden svg that adds nothing to the name (start position)', () => {
    render(
      <Button href="/r.pdf" icon={FiDownload}>
        Download Resume
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Download Resume' })
    expect(link).toHaveAccessibleName('Download Resume')
    const svg = link.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(link.firstChild).toBe(svg)
  })

  it('36. iconPosition="end" puts the svg after the text', () => {
    render(
      <Button icon={FiDownload} iconPosition="end">
        Next
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Next' })
    const svg = btn.querySelector('svg')
    expect(btn.lastChild).toBe(svg)
    const text = [...btn.childNodes].find((n) => n.nodeType === Node.TEXT_NODE)
    expect(text.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('37. onClick fires; aria-* / data-* are forwarded; className is appended', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button onClick={onClick} aria-describedby="hint" data-track="cta" className="my-custom">
        Click
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Click' })
    await user.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(btn).toHaveAttribute('aria-describedby', 'hint')
    expect(btn).toHaveAttribute('data-track', 'cta')
    expect(btn).toHaveClass('rounded-xl', 'my-custom')
  })

  it('37. Enter activates a button from the keyboard', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Press</Button>)
    await user.tab()
    expect(screen.getByRole('button', { name: 'Press' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('38. has a focus-visible outline and no bare outline-none', () => {
    render(
      <>
        <Button>A</Button>
        <Button href="#x" variant="secondary">
          B
        </Button>
      </>,
    )
    for (const el of [screen.getByRole('button', { name: 'A' }), screen.getByRole('link', { name: 'B' })]) {
      const classes = el.className.split(/\s+/)
      expect(classes).toContain('focus-visible:outline-2')
      if (classes.includes('outline-none')) {
        expect(classes.some((c) => c.startsWith('focus-visible:outline'))).toBe(true)
      }
    }
  })
})
