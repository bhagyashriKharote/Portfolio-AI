// Static checks for the foundation spec (docs/specs/foundation.md):
// criteria 1-2, 4-17 and 35-37. Files are read relative to process.cwd() (vite-project/).
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { Buffer } from 'node:buffer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { THEME_STORAGE_KEY } from './hooks/useTheme.js'
import profile from './data/profile.js'
import projects from './data/projects.js'

const root = process.cwd()
const p = (...parts) => path.join(root, ...parts)
const read = (...parts) => fs.readFileSync(p(...parts), 'utf8')
const exists = (...parts) => fs.existsSync(p(...parts))

const html = read('index.html')
const doc = new DOMParser().parseFromString(html, 'text/html')
const meta = (attr, key) => doc.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content')

const TITLE = 'Alex Morgan · SAP UI5 / Fiori Consultant'

// The inline no-flash script: a classic <script> in <head> with no src.
const inlineScripts = [...doc.head.querySelectorAll('script:not([src])')].filter(
  (s) => (s.getAttribute('type') ?? '') !== 'module',
)
const themeScript = inlineScripts.find((s) => s.textContent.includes('localStorage'))

// ---------------------------------------------------------------- Step 1
describe('Step 1: housekeeping', () => {
  it('1. package.json and package-lock.json are named "portfolio"', () => {
    const pkg = JSON.parse(read('package.json'))
    const lock = JSON.parse(read('package-lock.json'))
    expect(pkg.name).toBe('portfolio')
    expect(lock.name).toBe('portfolio')
    expect(lock.packages[''].name).toBe('portfolio')
  })

  it('2. demo files are gone', () => {
    // Names are joined at runtime so this file passes its own "no references" check below.
    for (const f of [['src/App', 'css'].join('.'), 'src/assets', ['public/icons', 'svg'].join('.')]) {
      expect(exists(f), f).toBe(false)
    }
  })

  it('2. dist/ is not part of the source tree (git-ignored, no demo leftovers)', () => {
    // `npm run build` (criterion 40) recreates dist/, so only assert it is ignored
    // and holds no starter assets. See tester report for the spec conflict.
    const ignored = read('.gitignore').split(/\r?\n/).map((l) => l.trim())
    expect(ignored).toContain('dist')
    if (exists('dist')) {
      const all = fs.readdirSync(p('dist'), { recursive: true }).map(String)
      const demo = ['hero', 'react', 'vite', 'icons'].map((n) => new RegExp(`(^|[\\\\/])${n}(\\.|-)`))
      for (const f of all) for (const re of demo) expect(re.test(f), f).toBe(false)
    }
  })

  it('2. no file under src/ references the removed demo assets', () => {
    // Built from parts so this file does not match itself.
    const banned = [['App', 'css'], ['react', 'svg'], ['vite', 'svg'], ['hero', 'png']].map((x) => x.join('.'))
    const files = fs
      .readdirSync(p('src'), { recursive: true })
      .map(String)
      .filter((f) => fs.statSync(p('src', f)).isFile())
    expect(files.length).toBeGreaterThan(0)
    for (const f of files) {
      const text = read('src', f)
      for (const b of banned) expect(text.includes(b), `${f} contains ${b}`).toBe(false)
    }
  })

  it('4. html lang, title and description length', () => {
    expect(doc.documentElement.getAttribute('lang')).toBe('en')
    expect(doc.title).toBe(TITLE)
    const description = meta('name', 'description')
    expect(description.length).toBeGreaterThanOrEqual(150)
    expect(description.length).toBeLessThanOrEqual(160)
  })

  it('5. Open Graph and Twitter tags, deploy TODO, and no og:url / og:image', () => {
    expect(meta('property', 'og:type')).toBe('website')
    for (const key of ['og:title', 'og:description', 'og:site_name', 'og:locale']) {
      expect(meta('property', key)?.trim(), key).toBeTruthy()
    }
    expect(meta('name', 'twitter:card')).toBe('summary_large_image')
    for (const key of ['twitter:title', 'twitter:description']) {
      expect(meta('name', key)?.trim(), key).toBeTruthy()
    }
    expect(html).toContain('TODO(deploy): absolute og:url / og:image')
    expect(doc.querySelector('meta[property="og:url"], meta[name="og:url"]')).toBeNull()
    expect(doc.querySelector('meta[property="og:image"], meta[name="og:image"]')).toBeNull()
  })

  it('5. OG / Twitter text matches the title and description (spec layout item 7-8)', () => {
    const description = meta('name', 'description')
    expect(meta('property', 'og:title')).toBe(TITLE)
    expect(meta('name', 'twitter:title')).toBe(TITLE)
    expect(meta('property', 'og:description')).toBe(description)
    expect(meta('name', 'twitter:description')).toBe(description)
    expect(meta('property', 'og:site_name')).toBe('Alex Morgan')
    expect(meta('property', 'og:locale')).toBe('en_US')
  })

  it('6. color-scheme and the two theme-color metas', () => {
    expect(meta('name', 'color-scheme')).toBe('light dark')
    const themeColors = [...doc.head.querySelectorAll('meta[name="theme-color"]')].map((m) => [
      m.getAttribute('media'),
      m.getAttribute('content').toUpperCase(),
    ])
    expect(themeColors).toHaveLength(2)
    expect(themeColors).toEqual(
      expect.arrayContaining([
        ['(prefers-color-scheme: light)', '#F5F6F7'],
        ['(prefers-color-scheme: dark)', '#0E1620'],
      ]),
    )
  })

  it('7. favicon link and monogram SVG', () => {
    const icon = doc.head.querySelector('link[rel="icon"]')
    expect(icon.getAttribute('href')).toBe('/favicon.svg')
    expect(icon.getAttribute('type')).toBe('image/svg+xml')

    const svgText = read('public/favicon.svg')
    const svg = new DOMParser().parseFromString(svgText, 'image/svg+xml').documentElement
    expect(svg.getAttribute('viewBox')).toBe('0 0 32 32')
    expect(svgText.toLowerCase()).toContain('#0070f2')
    const text = svg.getElementsByTagName('text')[0]
    expect(text.textContent.trim()).toBe('AM')
  })

  it('8. no third-party fonts, stylesheets or scripts', () => {
    expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/)
    for (const el of doc.querySelectorAll('link[rel~="stylesheet"], link[rel~="preconnect"], script[src]')) {
      const url = el.getAttribute('href') ?? el.getAttribute('src')
      expect(url, url).not.toMatch(/^(https?:)?\/\//i)
    }
  })
})

// ---------------------------------------------------------------- Step 2
const css = read('src/index.css')
const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '')

// Returns the body of the first `<selector> {` block, matching braces.
function block(source, header) {
  const start = source.indexOf(header)
  if (start === -1) return null
  const open = source.indexOf('{', start + header.length - 1)
  let depth = 0
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++
    else if (source[i] === '}' && --depth === 0) return source.slice(open + 1, i)
  }
  return null
}
// Finds a top-level block whose header is exactly `header` at the start of a line.
function topBlock(header) {
  const re = new RegExp(`(^|\\n)${header.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{`)
  const m = re.exec(cssNoComments)
  return m ? block(cssNoComments.slice(m.index), header) : null
}
function vars(body) {
  const out = {}
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim().replace(/\s+/g, ' ')
  return out
}

const theme = vars(topBlock('@theme') ?? '')
const light = vars(topBlock(':root') ?? '')
const dark = vars(topBlock('.dark') ?? '')
const themeInline = vars(topBlock('@theme inline') ?? '')

const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
const PRIMARY = ['#EBF5FF', '#D6EBFF', '#ADD5FF', '#75B6FF', '#3D94FA', '#1A80F5', '#0070F2', '#005AC4', '#00489E', '#00387A', '#00234D']
const ACCENT = ['#EAFBFA', '#CCF4F2', '#9BE8E4', '#5FD4D0', '#2BBDBA', '#0FA3A3', '#0B8282', '#086B6B', '#0A5556', '#0B4647', '#022B2C']

const SEMANTIC = {
  '--surface': ['#F5F6F7', '#0E1620'],
  '--surface-muted': ['#EBEEF1', '#121C27'],
  '--surface-raised': ['#FFFFFF', '#16212E'],
  '--fg': ['#1D2D3E', '#EAECEE'],
  '--fg-muted': ['#475E75', '#A9B4BE'],
  '--border': ['#D9DEE3', '#2A3847'],
  '--border-strong': ['#6A7F94', '#64768A'],
  '--link': ['#005AC4', '#75B6FF'],
  '--focus': ['#0070F2', '#3D94FA'],
  '--accent-fg': ['#086B6B', '#5FD4D0'],
  '--on-primary': ['#FFFFFF', '#FFFFFF'],
}
const ELEV = {
  '--elev-1': ['0 1px 2px rgb(0 35 77 / 0.06), 0 2px 8px rgb(0 35 77 / 0.06)', '0 1px 2px rgb(0 0 0 / 0.4)'],
  '--elev-2': [
    '0 2px 4px rgb(0 35 77 / 0.08), 0 12px 24px -6px rgb(0 35 77 / 0.16)',
    '0 2px 4px rgb(0 0 0 / 0.45), 0 12px 24px -6px rgb(0 0 0 / 0.5)',
  ],
}

describe('Step 2: styling and motion foundation', () => {
  it('9. folder structure with .gitkeep placeholders', () => {
    for (const dir of ['src/components/layout', 'src/components/ui', 'src/sections', 'src/data', 'src/hooks', 'src/lib']) {
      expect(exists(dir) && fs.statSync(p(dir)).isDirectory(), dir).toBe(true)
    }
    for (const dir of ['src/components/layout', 'src/components/ui', 'src/sections']) {
      expect(exists(dir, '.gitkeep'), `${dir}/.gitkeep`).toBe(true)
    }
  })

  it('10. dependencies, devDependencies and the Vite plugin', () => {
    const pkg = JSON.parse(read('package.json'))
    for (const d of ['tailwindcss', '@tailwindcss/vite']) expect(pkg.devDependencies, d).toHaveProperty([d])
    for (const d of ['motion', 'react-icons', '@fontsource-variable/sora', '@fontsource-variable/inter']) {
      expect(pkg.dependencies, d).toHaveProperty([d])
    }
    const config = read('vite.config.js')
    expect(config).toMatch(/import\s+(\w+)\s+from\s+['"]@tailwindcss\/vite['"]/)
    const pluginName = config.match(/import\s+(\w+)\s+from\s+['"]@tailwindcss\/vite['"]/)[1]
    expect(config).toMatch(new RegExp(`plugins:\\s*\\[[^\\]]*\\b${pluginName}\\(\\)`))
    expect(config).toMatch(/environment:\s*['"]jsdom['"]/)
    expect(config).toMatch(/globals:\s*true/)
    expect(config).toMatch(/setupFiles:\s*['"]\.\/src\/test\/setup\.js['"]/)
    expect(config).toMatch(/css:\s*false/)
  })

  it('11. index.css starts with the Tailwind import and defines the @theme tokens', () => {
    const firstLine = cssNoComments.split(/\r?\n/).map((l) => l.trim()).find(Boolean)
    expect(firstLine).toBe('@import "tailwindcss";')
    expect(css).toContain('@custom-variant dark (&:where(.dark, .dark *));')
    STEPS.forEach((step, i) => {
      expect(theme[`--color-primary-${step}`]?.toUpperCase(), `primary-${step}`).toBe(PRIMARY[i])
      expect(theme[`--color-accent-${step}`]?.toUpperCase(), `accent-${step}`).toBe(ACCENT[i])
    })
    expect(theme['--font-display']).toBe('"Sora Variable", ui-sans-serif, system-ui, sans-serif')
    expect(theme['--font-sans']).toBe('"Inter Variable", ui-sans-serif, system-ui, sans-serif')
    expect(theme['--text-display']).toBe('clamp(2.75rem, 1.5rem + 5vw, 4.75rem)')
    expect(theme['--text-h2']).toBe('clamp(2rem, 1.4rem + 2.4vw, 3rem)')
    expect(theme['--container-page']).toBe('72rem')
  })

  it('11. type-scale sub-tokens match the spec table', () => {
    expect(theme['--text-display--line-height']).toBe('1.02')
    expect(theme['--text-display--letter-spacing']).toBe('-0.025em')
    expect(theme['--text-display--font-weight']).toBe('700')
    expect(theme['--text-h2--line-height']).toBe('1.1')
    expect(theme['--text-h2--letter-spacing']).toBe('-0.02em')
    expect(theme['--text-h2--font-weight']).toBe('600')
    expect(css).not.toMatch(/--spacing\s*:/) // 4px base is Tailwind's default; not overridden
  })

  it('12. semantic variables in :root and .dark, exposed in @theme inline', () => {
    for (const [name, [l, d]] of Object.entries(SEMANTIC)) {
      expect(light[name]?.toUpperCase(), `:root ${name}`).toBe(l)
      expect(dark[name]?.toUpperCase(), `.dark ${name}`).toBe(d)
      expect(themeInline[`--color-${name.slice(2)}`], `@theme inline --color-${name.slice(2)}`).toBe(`var(${name})`)
    }
    for (const [name, [l, d]] of Object.entries(ELEV)) {
      expect(light[name], `:root ${name}`).toBe(l)
      expect(dark[name], `.dark ${name}`).toBe(d)
    }
    expect(themeInline['--shadow-raised']).toBe('var(--elev-1)')
    expect(themeInline['--shadow-lifted']).toBe('var(--elev-2)')
  })

  describe('13. WCAG contrast pairs (computed from index.css values)', () => {
    const lum = (hex) => {
      const n = hex.replace('#', '')
      const [r, g, b] = [0, 2, 4].map((i) => {
        const c = parseInt(n.slice(i, i + 2), 16) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const ratio = (a, b) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
      return (hi + 0.05) / (lo + 0.05)
    }
    const L = (v) => light[v]
    const D = (v) => dark[v]
    const pairs = [
      ['fg on surface (light)', L('--fg'), L('--surface'), 4.5],
      ['fg-muted on surface (light)', L('--fg-muted'), L('--surface'), 4.5],
      ['fg-muted on surface-muted (light)', L('--fg-muted'), L('--surface-muted'), 4.5],
      ['link on surface (light)', L('--link'), L('--surface'), 4.5],
      ['link on surface-raised (light)', L('--link'), L('--surface-raised'), 4.5],
      ['accent-fg on surface (light)', L('--accent-fg'), L('--surface'), 4.5],
      ['on-primary on primary-600', L('--on-primary'), theme['--color-primary-600'], 4.5],
      ['border-strong on surface (light)', L('--border-strong'), L('--surface'), 3],
      ['focus on surface (light)', L('--focus'), L('--surface'), 3],
      ['fg on surface (dark)', D('--fg'), D('--surface'), 4.5],
      ['fg-muted on surface-raised (dark)', D('--fg-muted'), D('--surface-raised'), 4.5],
      ['link on surface-raised (dark)', D('--link'), D('--surface-raised'), 4.5],
      ['accent-fg on surface-raised (dark)', D('--accent-fg'), D('--surface-raised'), 4.5],
      ['border-strong on surface-raised (dark)', D('--border-strong'), D('--surface-raised'), 3],
      ['focus on surface (dark)', D('--focus'), D('--surface'), 3],
      // Also in spec text: hover fill primary-700 with on-primary.
      ['on-primary on primary-700 (hover)', L('--on-primary'), theme['--color-primary-700'], 4.5],
    ]
    it.each(pairs)('%s meets its threshold', (_, fg, bg, needs) => {
      expect(fg).toMatch(/^#[0-9A-F]{6}$/i)
      expect(bg).toMatch(/^#[0-9A-F]{6}$/i)
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(needs)
    })
  })

  it('14. reduced-motion-safe scrolling, nav height, focus ring, no outline:none or transitions', () => {
    const media = block(cssNoComments, '@media (prefers-reduced-motion: no-preference)')
    expect(media).toMatch(/scroll-behavior\s*:\s*smooth/)
    const outside = cssNoComments.replace(`@media (prefers-reduced-motion: no-preference) {${media}}`, '')
    expect(outside).not.toMatch(/scroll-behavior/)

    expect(light['--nav-height']).toBe('4rem')
    expect(block(cssNoComments, '[id]')).toMatch(/scroll-margin-top\s*:\s*var\(--nav-height\)/)
    expect(block(cssNoComments, ':focus-visible')).toMatch(/outline\s*:[^;]*var\(--color-focus\)/)
    expect(cssNoComments).not.toMatch(/outline\s*:\s*(none|0)\b/)
    expect(cssNoComments).not.toMatch(/(^|[\s;{])transition(-[a-z-]+)?\s*:/)
  })

  it('15. main.jsx imports both fonts before index.css', () => {
    const main = read('src/main.jsx')
    const sora = main.indexOf("'@fontsource-variable/sora'")
    const inter = main.indexOf("'@fontsource-variable/inter'")
    const cssImport = main.indexOf("'./index.css'")
    expect(sora).toBeGreaterThan(-1)
    expect(inter).toBeGreaterThan(-1)
    expect(cssImport).toBeGreaterThan(-1)
    expect(sora).toBeLessThan(cssImport)
    expect(inter).toBeLessThan(cssImport)
  })

  describe('16. inline no-flash theme script', () => {
    const DARK_QUERY = '(prefers-color-scheme: dark)'
    const run = () => new Function(themeScript.textContent)()
    const mockOsDark = (isDark) =>
      vi.spyOn(window, 'matchMedia').mockImplementation((q) => ({
        matches: q === DARK_QUERY ? isDark : false,
        media: q,
        addEventListener() {},
        removeEventListener() {},
      }))
    const isDark = () => document.documentElement.classList.contains('dark')

    afterEach(() => {
      vi.restoreAllMocks()
      localStorage.clear()
      document.documentElement.classList.remove('dark')
    })

    it('is a classic inline script in <head>, before any stylesheet or module script, using key "theme"', () => {
      expect(themeScript).toBeDefined()
      expect(themeScript.parentElement).toBe(doc.head)
      expect(themeScript.hasAttribute('type')).toBe(false)
      const all = [...doc.querySelectorAll('*')]
      const idx = all.indexOf(themeScript)
      const firstStylesheet = doc.querySelector('link[rel~="stylesheet"]')
      const firstModule = doc.querySelector('script[type="module"]')
      expect(firstModule).not.toBeNull()
      expect(idx).toBeLessThan(all.indexOf(firstModule))
      if (firstStylesheet) expect(idx).toBeLessThan(all.indexOf(firstStylesheet))
      expect(themeScript.textContent).toMatch(/['"]theme['"]/)
    })

    it('(a) stored theme=dark adds the dark class', () => {
      mockOsDark(false)
      localStorage.setItem('theme', 'dark')
      run()
      expect(isDark()).toBe(true)
    })

    it('(b) stored theme=light with OS dark does not add it', () => {
      mockOsDark(true)
      localStorage.setItem('theme', 'light')
      run()
      expect(isDark()).toBe(false)
    })

    it('(c) no stored value with OS dark adds it', () => {
      mockOsDark(true)
      run()
      expect(isDark()).toBe(true)
    })

    it('(d) no stored value with OS light does not add it', () => {
      mockOsDark(false)
      run()
      expect(isDark()).toBe(false)
    })

    it('(e) a throwing localStorage.getItem does not raise', () => {
      mockOsDark(true)
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError')
      })
      expect(run).not.toThrow()
    })
  })

  it('17. THEME_STORAGE_KEY equals the key read by the inline script', () => {
    expect(THEME_STORAGE_KEY).toBe('theme')
    const key = themeScript.textContent.match(/localStorage\.getItem\(\s*['"]([^'"]+)['"]\s*\)/)[1]
    expect(key).toBe(THEME_STORAGE_KEY)
  })
})

// ---------------------------------------------------------------- Step 3
describe('Step 3: assets', () => {
  it('35. profile placeholder SVG exists, is 800x800 and marked as dummy', () => {
    const file = 'public/images/profile-placeholder.svg'
    expect(exists(file)).toBe(true)
    const svg = read(file)
    expect(svg).toContain('viewBox="0 0 800 800"')
    expect(svg).toContain('DUMMY CONTENT')
    expect(path.normalize(p('public', profile.photo))).toBe(path.normalize(p(file)))
  })

  it.each(projects.map((pr) => [pr.id, pr.image]))('35. project SVG %s is 1600x1000 and marked as dummy', (_, image) => {
    const svg = read('public', image)
    expect(svg).toContain('viewBox="0 0 1600 1000"')
    expect(svg).toContain('DUMMY CONTENT')
  })

  describe('36. resume.pdf structure', () => {
    const buf = fs.readFileSync(p('public/resume.pdf'))
    const s = buf.toString('latin1') // 1 char per byte, so indexes are byte offsets

    it('has the header, binary marker and %%EOF trailer', () => {
      expect(s.startsWith('%PDF-1.4\n')).toBe(true)
      expect([...buf.subarray(9, 15)]).toEqual([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])
      expect(s).toMatch(/%%EOF\n?$/)
      expect(s).not.toContain('\r')
      expect(s).toContain('DUMMY RESUME')
    })

    it('startxref points at the xref keyword', () => {
      const startxref = Number(s.match(/startxref\n(\d+)\n%%EOF\n?$/)[1])
      expect(s.slice(startxref, startxref + 5)).toBe('xref\n')
      expect(s.lastIndexOf('\nxref\n') + 1).toBe(startxref)
    })

    it('xref entries are exact offsets of objects 1-5', () => {
      const xrefAt = s.lastIndexOf('xref\n0 6\n')
      expect(xrefAt).toBeGreaterThan(-1)
      const table = s.slice(xrefAt + 'xref\n0 6\n'.length, s.indexOf('trailer'))
      expect(table.length).toBe(6 * 20)
      const entries = table.match(/.{20}/gs)
      expect(entries[0]).toBe('0000000000 65535 f \n')
      for (let n = 1; n <= 5; n++) {
        const m = entries[n].match(/^(\d{10}) 00000 n \n$/)
        expect(m, `entry ${n}`).not.toBeNull()
        expect(s.slice(Number(m[1])).startsWith(`${n} 0 obj`), `object ${n} offset`).toBe(true)
      }
      expect(s.match(/\b\d+ 0 obj\b/g)).toHaveLength(5)
    })

    it('trailer has /Size 6 and /Root 1 0 R', () => {
      const trailer = s.slice(s.indexOf('trailer'))
      expect(trailer).toContain('/Size 6')
      expect(trailer).toContain('/Root 1 0 R')
    })

    it('content stream /Length equals the actual stream length', () => {
      const m = s.match(/\/Length (\d+)\s*>>\s*stream\n([\s\S]*?)\nendstream/)
      expect(m).not.toBeNull()
      expect(Number(m[1])).toBe(Buffer.byteLength(m[2], 'latin1'))
    })
  })

  it('37. repo-root .gitattributes marks PDFs binary', () => {
    const attrs = fs.readFileSync(path.join(root, '..', '.gitattributes'), 'utf8')
    const lines = attrs.split(/\r?\n/).map((l) => l.trim().replace(/\s+/g, ' '))
    expect(lines).toContain('*.pdf binary')
    expect(lines).toContain('*.svg text eol=lf')
  })
})
