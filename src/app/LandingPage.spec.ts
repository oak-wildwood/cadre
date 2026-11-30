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

  it('links only to the project repository, so the page loads nothing third-party', () => {
    const wrapper = mount(App)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href') ?? '')

    for (const href of hrefs) {
      expect(href.startsWith('https://github.com/oak-wildwood/cadre')).toBe(true)
    }
    expect(wrapper.findAll('img, script, iframe, link')).toHaveLength(0)
  })

  it('shows how to run the demo locally', () => {
    const wrapper = mount(App)

    expect(wrapper.find('pre').text()).toContain('npm run demo')
  })

  it('states the status, the security posture and the limitations', () => {
    const wrapper = mount(App)
    const headings = wrapper.findAll('h2').map((h) => h.text())

    expect(headings).toEqual(
      expect.arrayContaining([
        'Status',
        'What works today',
        'Try the demo',
        'Security in plain words',
        'Limitations',
      ]),
    )
    expect(wrapper.text()).toContain("don't trust it with a real roster yet")
    expect(wrapper.text()).toContain('A forgotten passphrase means the data is gone')
    expect(wrapper.text()).toContain(
      "Unlock time on Firefox, Safari and low-end phones hasn't been measured",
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
