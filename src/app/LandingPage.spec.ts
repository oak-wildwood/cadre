import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import App from './LandingPage.vue'

describe('LandingPage', () => {
  it('renders the root component', () => {
    const wrapper = mount(App)

    expect(wrapper.find('h1').text()).toBe('Cadre')
  })

  it('names who Cadre is for', () => {
    const wrapper = mount(App)
    const text = wrapper.text()

    expect(text).toContain('Mutual aid groups')
    expect(text).toContain('Tenant unions')
    expect(text).toContain('Organizing committees')
    expect(text).toContain('Small newsrooms')
  })

  it('links to the repo, README, threat model, roadmap, demo and dev docs', () => {
    const wrapper = mount(App)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    const doc = (path: string) => `https://github.com/oak-wildwood/cadre/blob/main/${path}`

    expect(hrefs).toContain('https://github.com/oak-wildwood/cadre')
    expect(hrefs).toContain('https://github.com/oak-wildwood/cadre#readme')
    expect(hrefs).toContain(doc('docs/threat-model.md'))
    expect(hrefs).toContain(doc('docs/roadmap.md'))
    expect(hrefs).toContain(doc('docs/demo.md'))
    expect(hrefs).toContain(doc('docs/dev.md'))
  })

  it('links only to the repo, nodejs.org and its own sections, and loads nothing third-party', () => {
    const wrapper = mount(App)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href') ?? '')

    for (const href of hrefs) {
      const allowed =
        href.startsWith('https://github.com/oak-wildwood/cadre') ||
        href === 'https://nodejs.org' ||
        href.startsWith('#')
      expect(allowed, href).toBe(true)
    }
    expect(wrapper.findAll('img, script, iframe, link')).toHaveLength(0)
  })

  it('points every in-page link at a section that exists', () => {
    const wrapper = mount(App)
    const anchors = wrapper
      .findAll('a')
      .map((a) => a.attributes('href') ?? '')
      .filter((href) => href.startsWith('#'))

    expect(anchors.length).toBeGreaterThan(0)
    for (const href of anchors) {
      expect(wrapper.find(href).exists(), href).toBe(true)
    }
  })

  it('walks through setup and the demo with the real commands', () => {
    const wrapper = mount(App)
    const code = wrapper.findAll('pre').map((p) => p.text())

    expect(code.join('\n')).toContain('git clone https://github.com/oak-wildwood/cadre.git')
    expect(code).toContain('npm run dev')
    expect(code).toContain('npm run demo')
    expect(wrapper.find('#set-up').text()).toContain('http://localhost:5173/app.html')
    expect(wrapper.find('#set-up').text()).toContain('at least 15 characters')
  })

  it('answers common questions, including that there is no hosted version', () => {
    const wrapper = mount(App)
    const questions = wrapper.findAll('#faq summary').map((s) => s.text())

    expect(questions).toContain('Is there a hosted version I can sign up for?')
    expect(questions).toContain('What if I forget my passphrase?')
  })

  it('states the status, the security posture and the limitations', () => {
    const wrapper = mount(App)
    const headings = wrapper.findAll('h2').map((h) => h.text())

    expect(headings).toEqual(
      expect.arrayContaining([
        'Stage: alpha',
        'How it works',
        'Set it up',
        'Try the demo',
        'Questions',
        'Security in plain words',
        'Limitations',
      ]),
    )
    expect(wrapper.text()).toContain("don't trust it with a real roster yet")
    expect(wrapper.text()).toContain('A forgotten passphrase means the data is gone')
    expect(wrapper.text()).toContain(
      'How long unlocking takes on Firefox, Safari and low-end phones',
    )
  })

  it('collects no visitor data: no forms and no inputs', () => {
    const wrapper = mount(App)

    expect(wrapper.findAll('form')).toHaveLength(0)
    expect(wrapper.findAll('input')).toHaveLength(0)
    expect(wrapper.findAll('textarea')).toHaveLength(0)
    expect(wrapper.findAll('button')).toHaveLength(0)
  })
})
