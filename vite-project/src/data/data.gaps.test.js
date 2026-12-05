// Gap tests for the data layer (criteria 28-34) not covered by data.test.js.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'
import profile from './profile.js'
import socials from './socials.js'
import skills from './skills.js'
import experience from './experience.js'
import projects, { projectCategories } from './projects.js'

const all = { profile, socials, skills, experience, projects, projectCategories }
const dataDir = path.join(process.cwd(), 'src/data')

// Walks every value and yields [keyPath, value] for strings.
function* strings(value, keyPath = []) {
  if (typeof value === 'string') yield [keyPath, value]
  else if (Array.isArray(value)) for (const [i, v] of value.entries()) yield* strings(v, [...keyPath, i])
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) yield* strings(v, [...keyPath, k])
}

describe('data (gaps)', () => {
  it('28. profile field types match the table', () => {
    expect(profile.photo === null || typeof profile.photo === 'string').toBe(true)
    expect(typeof profile.yearsOfExperience).toBe('number')
    expect(typeof profile.cta).toBe('object')
    expect(Object.keys(profile).sort()).toEqual(
      ['name', 'initials', 'role', 'tagline', 'pitch', 'location', 'email', 'yearsOfExperience', 'photo', 'photoAlt', 'resumeUrl', 'cta', 'availability'].sort(),
    )
    expect(profile.role).toBe('SAP UI5 / Fiori Consultant')
  })

  it('28. Hero fields carry a TODO(user) comment', () => {
    const src = fs.readFileSync(path.join(dataDir, 'profile.js'), 'utf8')
    for (const field of ['name', 'role', 'pitch', 'photo', 'photoAlt', 'resumeUrl', 'cta']) {
      // The comment may sit on the field line or on the value's line for wrapped strings.
      const re = new RegExp(`^\\s*${field}:[^\\n]*(\\n[^\\n:]*)?//\\s*TODO\\(user\\)`, 'm')
      expect(re.test(src), field).toBe(true)
    }
  })

  it('29. social labels match the table', () => {
    expect(socials.map((s) => [s.label, s.icon])).toEqual([
      ['LinkedIn', 'FaLinkedin'],
      ['GitHub', 'FaGithub'],
      ['SAP Community', 'FaUsers'],
      ['Email', 'FaEnvelope'],
    ])
  })

  it('30. every skill group has a non-empty items array with non-empty names', () => {
    for (const g of skills) {
      expect(Array.isArray(g.items) && g.items.length > 0, g.id).toBe(true)
      for (const item of g.items) expect(typeof item.name === 'string' && item.name.trim().length > 0).toBe(true)
    }
  })

  it('32. project tags and links are strings', () => {
    expect(projectCategories).toEqual(['Fiori Elements', 'Freestyle UI5', 'BTP / CAP'])
    for (const p of projects) {
      expect(p.tags.every((t) => typeof t === 'string' && t.trim().length > 0), p.id).toBe(true)
      expect(typeof p.links.demo).toBe('string')
      expect(typeof p.links.repo).toBe('string')
    }
  })

  it('33. skill item names are unique across each group', () => {
    for (const g of skills) {
      const names = g.items.map((i) => i.name)
      expect(new Set(names).size, g.id).toBe(names.length)
    }
  })

  it('34. every URL-like value and every email in all data is safe', () => {
    const checked = []
    for (const [keyPath, v] of strings(all)) {
      const key = keyPath.at(-1)
      const isUrlKey = key === 'href' || keyPath.includes('links')
      const looksLikeUrl = /^(https?:|mailto:|www\.)/i.test(v)
      if (isUrlKey || looksLikeUrl) {
        checked.push(v)
        const ok = v === '#' || /^mailto:[^@\s]+@example\.com$/.test(v) || v.startsWith('https://example.com/')
        expect(ok, `${keyPath.join('.')} = ${v}`).toBe(true)
      }
      for (const email of v.match(/[^\s@:]+@[^\s@]+\.[a-z]+/gi) ?? []) {
        expect(email.endsWith('@example.com'), `${keyPath.join('.')} = ${email}`).toBe(true)
      }
    }
    expect(checked.length).toBeGreaterThanOrEqual(socials.length + projects.length * 2)
  })

  it('27. data files are plain JS: no JSX and no imports', () => {
    for (const name of ['profile', 'socials', 'skills', 'experience', 'projects']) {
      const src = fs.readFileSync(path.join(dataDir, `${name}.js`), 'utf8')
      expect(src, name).not.toMatch(/^\s*import\s/m)
      expect(src, name).not.toMatch(/<[A-Za-z][^>]*\/?>/)
      expect(src, name).toMatch(/export default/)
    }
  })
})
