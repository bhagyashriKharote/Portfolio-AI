// docs/specs/about-section.md AC 1-5: About data (src/data/about.js).
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'
import about from './about.js'
import profile from './profile.js'

const source = () => fs.readFileSync(path.join(process.cwd(), 'src/data/about.js'), 'utf8')
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0

describe('about.js data', () => {
  it('1. has exactly the expected keys, a title, an eyebrow and both labels', () => {
    expect(Object.keys(about).sort()).toEqual(['bio', 'currently', 'focusAreas', 'heading', 'labels', 'stats'])
    expect(nonEmpty(about.heading.title)).toBe(true)
    expect(typeof about.heading.eyebrow).toBe('string')
    expect(nonEmpty(about.heading.eyebrow)).toBe(true)
    expect(nonEmpty(about.labels.facts)).toBe(true)
    expect(nonEmpty(about.labels.focus)).toBe(true)
  })

  it('2. bio has 2-3 trimmed non-empty paragraphs, not the pitch, not duplicating the years', () => {
    expect(Array.isArray(about.bio)).toBe(true)
    expect(about.bio.length).toBeGreaterThanOrEqual(2)
    expect(about.bio.length).toBeLessThanOrEqual(3)
    for (const p of about.bio) {
      expect(nonEmpty(p)).toBe(true)
      expect(p).toBe(p.trim())
      expect(p).not.toBe(profile.pitch)
      expect(p).not.toContain(`${profile.yearsOfExperience} years`)
    }
  })

  it('3. currently is a string', () => {
    expect(typeof about.currently).toBe('string')
  })

  it('4. stats: 3 unique ids in order, value XOR source, valid sources and kinds', () => {
    expect(about.stats.map((s) => s.id)).toEqual(['years', 'apps', 'location'])
    expect(new Set(about.stats.map((s) => s.id)).size).toBe(3)
    for (const s of about.stats) {
      expect(nonEmpty(s.label), s.id).toBe(true)
      const hasValue = 'value' in s
      const hasSource = 'source' in s
      expect(hasValue !== hasSource, `${s.id}: exactly one of value/source`).toBe(true)
      if (hasValue) expect(nonEmpty(s.value)).toBe(true)
      if (hasSource) {
        expect(['yearsOfExperience', 'location']).toContain(s.source)
        expect(Object.keys(profile)).toContain(s.source)
      }
      if ('kind' in s) expect(['number', 'text']).toContain(s.kind)
    }
    const [years, apps, location] = about.stats
    expect(years.source).toBe('yearsOfExperience')
    expect(years).not.toHaveProperty('value')
    expect(location.source).toBe('location')
    expect(location).not.toHaveProperty('value')
    expect(location.kind).toBe('text')
    expect(apps.label).toBe('Fiori apps delivered')
    expect(nonEmpty(apps.value)).toBe(true)
  })

  it('5. focusAreas has 3-6 unique non-empty strings; file is plain dummy-content JS', () => {
    expect(about.focusAreas.length).toBeGreaterThanOrEqual(3)
    expect(about.focusAreas.length).toBeLessThanOrEqual(6)
    expect(about.focusAreas.every(nonEmpty)).toBe(true)
    expect(new Set(about.focusAreas).size).toBe(about.focusAreas.length)

    const src = source()
    expect(src.startsWith('// DUMMY CONTENT')).toBe(true)
    expect(src).toContain('TODO(user)')
    expect(src).toContain('export default')
    expect(src).not.toMatch(/^\s*import\s/m)
    expect(src).not.toMatch(/<[A-Za-z][^>]*>/) // no JSX
  })
})
