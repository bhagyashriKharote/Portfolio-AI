import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'
import * as Fa from 'react-icons/fa'
import profile from './profile.js'
import socials from './socials.js'
import skills from './skills.js'
import experience from './experience.js'
import projects, { projectCategories } from './projects.js'

const publicDir = path.join(process.cwd(), 'public')
const dataDir = path.join(process.cwd(), 'src/data')
const MARKER = '// DUMMY CONTENT — replace with real info'
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0
const unique = (list) => new Set(list).size === list.length
const safeUrl = (v) =>
  v === '#' || /^mailto:[^@]+@example\.com$/.test(v) || v.startsWith('https://example.com/')

describe('data files', () => {
  it.each(['profile', 'socials', 'skills', 'experience', 'projects'])(
    '%s.js starts with the dummy marker',
    (name) => {
      const first = fs.readFileSync(path.join(dataDir, `${name}.js`), 'utf8').split(/\r?\n/)[0]
      expect(first).toBe(MARKER)
    },
  )
})

describe('profile', () => {
  it('has every field with the documented types', () => {
    for (const key of ['name', 'initials', 'role', 'tagline', 'pitch', 'location', 'email', 'photo', 'photoAlt', 'resumeUrl']) {
      expect(nonEmpty(profile[key]), key).toBe(true)
    }
    expect(profile.name).toBe('Alex Morgan')
    expect(profile.initials).toBe('AM')
    expect(profile.resumeUrl).toBe('/resume.pdf')
    expect(profile.photo.startsWith('/')).toBe(true)
    expect(fs.existsSync(path.join(publicDir, profile.photo))).toBe(true)
    expect(profile.cta).toEqual({ projects: 'View Projects', resume: 'Download Resume' })
    expect(profile.email.endsWith('@example.com')).toBe(true)
    expect(Number.isInteger(profile.yearsOfExperience) && profile.yearsOfExperience > 0).toBe(true)
    expect(profile.tagline.length).toBeLessThanOrEqual(80)
    expect(profile.pitch.length).toBeLessThanOrEqual(240)
  })
})

describe('socials', () => {
  it('lists the four profiles in order with valid fa icons', () => {
    expect(socials.map((s) => s.id)).toEqual(['linkedin', 'github', 'sap-community', 'email'])
    for (const s of socials) {
      expect(nonEmpty(s.label) && nonEmpty(s.href) && nonEmpty(s.icon)).toBe(true)
      expect(typeof Fa[s.icon], s.icon).toBe('function')
      expect(safeUrl(s.href), s.href).toBe(true)
    }
    expect(socials[2].icon).toBe('FaUsers')
    expect(socials[3].href).toBe('mailto:alex.morgan@example.com')
  })
})

describe('skills', () => {
  const required = {
    'sap-ui5-fiori': ['SAPUI5', 'Fiori Elements', 'Fiori Launchpad', 'SAP BTP', 'CAP', 'OData V2/V4', 'SAP Gateway', 'ABAP RAP (basics)', 'SAP Business Application Studio'],
    frontend: ['JavaScript', 'TypeScript', 'React', 'HTML', 'CSS'],
    tools: ['Git', 'CI/CD', 'Jira', 'Postman', 'npm'],
  }
  it('has the three groups with their required items', () => {
    expect(skills.map((g) => g.id)).toEqual(Object.keys(required))
    for (const group of skills) {
      expect(nonEmpty(group.title)).toBe(true)
      const names = group.items.map((i) => i.name)
      expect(names).toEqual(expect.arrayContaining(required[group.id]))
      expect(unique(names)).toBe(true)
      for (const item of group.items) {
        if (item.level !== undefined) expect(['expert', 'advanced', 'working']).toContain(item.level)
      }
    }
  })
})

describe('experience', () => {
  it('is a valid newest-first timeline', () => {
    expect(experience.length).toBeGreaterThanOrEqual(3)
    expect(experience.length).toBeLessThanOrEqual(4)
    expect(experience.filter((e) => e.end === null)).toHaveLength(1)
    expect(experience[0].end).toBeNull()
    experience.forEach((e, i) => {
      expect(e.start).toMatch(MONTH)
      if (i > 0) {
        expect(e.end).toMatch(MONTH)
        expect(e.end >= e.start).toBe(true)
        expect(e.start <= experience[i - 1].start).toBe(true)
      }
      for (const key of ['company', 'role', 'location', 'summary']) expect(nonEmpty(e[key])).toBe(true)
      expect(e.highlights.length).toBeGreaterThanOrEqual(2)
      expect(e.highlights.length).toBeLessThanOrEqual(4)
      expect(e.highlights.every(nonEmpty)).toBe(true)
      expect(e.tech.length).toBeGreaterThanOrEqual(1)
      expect(e.tech.every(nonEmpty)).toBe(true)
    })
  })
})

describe('projects', () => {
  it('has valid entries and uses every category', () => {
    expect(projects.length).toBeGreaterThanOrEqual(4)
    expect(projects.length).toBeLessThanOrEqual(6)
    for (const p of projects) {
      expect(projectCategories).toContain(p.category)
      expect(p.image).toBe(`/images/projects/${p.id}.svg`)
      expect(fs.existsSync(path.join(publicDir, p.image)), p.image).toBe(true)
      for (const key of ['title', 'summary', 'imageAlt']) expect(nonEmpty(p[key])).toBe(true)
      expect(p.summary.length).toBeLessThanOrEqual(200)
      expect(p.tags.length).toBeGreaterThanOrEqual(1)
      expect(p.tags.length).toBeLessThanOrEqual(5)
      expect(safeUrl(p.links.demo) && safeUrl(p.links.repo)).toBe(true)
    }
    for (const c of projectCategories) expect(projects.some((p) => p.category === c), c).toBe(true)
  })
})

describe('ids', () => {
  it('are unique kebab-case within each collection', () => {
    for (const list of [socials, skills, experience, projects]) {
      const ids = list.map((x) => x.id)
      expect(unique(ids)).toBe(true)
      ids.forEach((id) => expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/))
    }
  })
})
