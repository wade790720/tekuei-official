import assert from 'node:assert/strict'
import { test } from 'node:test'
import { localizeProjects, projectLink, publishedProjects, withCodeProjects } from '../src/lib/projectHref.ts'
import { adjacentProjects, linkLabel, projectFacts } from '../src/data/projects.ts'
import type { CodeProject } from '../src/lib/projectHref.ts'
import type { ProjectData } from '../src/lib/siteData.ts'
import { docOf, nodeAt } from './testDoc.ts'

const CODE: CodeProject[] = [{ id: 'sre', title: 'SRE', link: 'https://example.com/', page: { zh: '中文', en: 'English' } }]
const saved = (): ProjectData => ({ items: [{ id: 'matsu', title: 'Biennial', titleEmWord: 'Matsu', caseHref: '/cases/matsu' }] })

test('a project that began as code joins the list once, with its page, and stays deleted when Wade deletes it', () => {
  const once = withCodeProjects(saved(), CODE)
  assert.deepEqual(once.items.map((i) => i.id), ['matsu', 'sre'])
  assert.equal('page' in once.items[1], false, 'the page is not a field of the project')
  assert.equal(nodeAt(docOf(once.content?.zh?.sre), 0, 0).text, '中文')
  assert.deepEqual(withCodeProjects(once, CODE), once, 'loading again adds nothing')

  const edited = structuredClone(once)
  assert.ok(edited.content?.zh)
  edited.content.zh.sre = { doc: { type: 'doc', content: [] } }
  assert.deepEqual(withCodeProjects(edited, CODE).content?.zh?.sre, edited.content.zh.sre, 'a page Wade wrote is kept')

  const noPage = { items: [...saved().items, { id: 'sre', title: 'SRE Official' }] }
  const filled = withCodeProjects(noPage, CODE)
  assert.equal(filled.items[1].title, 'SRE Official', 'the saved project is not replaced')
  assert.ok(filled.content?.zh?.sre, 'a saved project with no page gets the starting page')

  assert.deepEqual(withCodeProjects({ ...saved(), removed: ['sre'] }, CODE).items.map((i) => i.id), ['matsu'])
})

test('the English list uses the project English first, then the bundled one, then the Chinese', () => {
  const projects: ProjectData = {
    items: [
      { id: 'a', title: '甲', client: '客戶' },
      { id: 'b', title: '乙', client: '乙方', en: { title: 'B', client: '' } },
      { id: 'matsu', title: 'Biennial', titleEmWord: 'Matsu' },
    ],
  }
  const en = localizeProjects(projects, 'en', { matsu: { title: 'Biennial', titleEmWord: 'Matsu', client: 'Matsu Biennial' } })
  assert.equal(en.items[0].title, '甲')
  assert.equal(en.items[1].title, 'B')
  assert.equal(en.items[1].client, '乙方', 'an empty English field falls back, it does not blank the card')
  assert.equal(en.items[2].client, 'Matsu Biennial')
  assert.equal(localizeProjects(projects, 'zh'), projects)
})

test('readers never get a draft, and a card links to the page when there is one', () => {
  const projects: ProjectData = {
    items: [{ id: 'a', draft: true }, { id: 'b', link: 'https://b.example/' }, { id: 'c', link: 'https://c.example/' }],
    content: { zh: { c: { doc: {} } } },
  }
  assert.deepEqual(publishedProjects(projects).items.map((i) => i.id), ['b', 'c'])
  assert.equal(projectLink(projects.items[1], projects), 'https://b.example/')
  assert.equal(projectLink(projects.items[2], projects), '/projects/c')
})

test('a card whose saved link is javascript: opens the project page, not the script', () => {
  assert.equal(projectLink({ id: 'x', link: 'javascript:alert(1)' }), '/projects/x')
  assert.equal(projectLink({ id: 'y', link: 'https://y.example/' }), 'https://y.example/')
})

test('the Link fact shows the site name, and a link that is not a full URL as written', () => {
  assert.equal(linkLabel('https://www.matsu-biennial.tw/zh/about/'), 'matsu-biennial.tw')
  assert.equal(linkLabel('https://'), '')
  assert.equal(linkLabel('mailto:hi@example.com'), 'mailto:hi@example.com')
  assert.equal(linkLabel('/projects/sre'), '/projects/sre')
})

test('an exhibition opens with when and where it was on, a website with its link', () => {
  const item = { id: 'chaos', type: 'exhibition' as const, link: 'https://monolab.world/', date: '2022.05.20 – 05.22', venue: '台北 101', en: { venue: 'Taipei 101' } }
  const labels = (facts: ReturnType<typeof projectFacts>) => facts.map(([label]) => label)
  assert.deepEqual(projectFacts(item, 'zh').at(-1), ['On view', ['2022.05.20 – 05.22', '台北 101']])
  assert.deepEqual(labels(projectFacts({ ...item, date: '', venue: '' }, 'zh')), ['Type'])
  assert.deepEqual(projectFacts({ ...item, type: 'web' }, 'zh').at(-1), ['Link', ['monolab.world'], 'https://monolab.world/'])
  const en = localizeProjects({ items: [item] }, 'en').items[0]
  assert.deepEqual(en && projectFacts(en, 'en').at(-1), ['On view', ['2022.05.20 – 05.22', 'Taipei 101']])
})

test('the previous and next project follow the list, by section, skipping drafts and projects with no page', () => {
  const items = [
    { id: 'show', type: 'exhibition' as const },
    { id: 'site-a', type: 'web' as const },
    { id: 'draft', type: 'web' as const, draft: true },
    { id: 'outside', type: 'web' as const },
    { id: 'site-b', type: 'web' as const },
  ]
  const pages = ['show', 'site-a', 'draft', 'site-b']
  const ids = (id: string) => {
    const { prev, next } = adjacentProjects(items, id, pages)
    return [prev?.id ?? null, next?.id ?? null]
  }
  assert.deepEqual(ids('site-a'), [null, 'site-b'])
  assert.deepEqual(ids('site-b'), ['site-a', 'show'])
  assert.deepEqual(ids('show'), ['site-b', null])
  assert.deepEqual(ids('outside'), [null, null])
})
