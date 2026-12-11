import { resolveLabel, type AtlasPlace, type Country } from './atlas'

type Source = AtlasPlace['sources'][number]
type Status = AtlasPlace['names'][number]['status']

const statusText = { draft: 'Draft', provisional: 'Provisional', reviewed: 'Reviewed' }
const explanationText = { meaning: '字義・語義', etymology: '語源', naming_history: '命名経緯' }
const languageNames = new Intl.DisplayNames('ja', { type: 'language' })

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text?: string,
  className?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (className) node.className = className
  return node
}

function localized(node: HTMLElement, text: string, languageTag: string) {
  const value = element('bdi', text)
  value.lang = languageTag
  node.append(value)
}

function sourceLink(source: Source) {
  const link = element('a', source.title)
  link.href = source.url
  return link
}

function provenance(status: Status, ids: string[], sources: AtlasPlace['sources']) {
  const line = element('div', undefined, 'record-meta')
  line.append(element('span', statusText[status], 'record-status'))
  for (const source of sources) {
    if (ids.includes(source.id)) line.append(sourceLink(source))
  }
  return line
}

function knownDetails(record: AtlasPlace) {
  const body = element('div', undefined, 'country-body')
  const sources = record.sources
  const endonyms = record.names.filter((name) => name.roles.includes('endonym'))
  if (endonyms.length === 0) body.append(element('p', '現地名称は未収録です。'))

  for (const name of [...endonyms, ...record.names.filter((name) => !name.roles.includes('endonym'))]) {
    const entry = element('article', undefined, 'name-card')
    const heading = element('h3')
    localized(heading, name.text, name.languageTag)
    const language = languageNames.of(name.languageTag) ?? name.languageTag
    const role = name.roles.includes('endonym') ? '現地名称' : '慣用名'
    entry.append(heading, element('p', `${role} · ${language} · ${name.languageTag}`, 'language'))
    if (name.usageNote) entry.append(element('p', name.usageNote))
    entry.append(provenance(name.status, name.sourceIds, sources))

    const readings = record.pronunciations.filter(({ nameId }) => nameId === name.id)
    if (readings.length === 0 && name.roles.includes('endonym')) {
      entry.append(element('p', '読みは未収録です。', 'muted'))
    }
    for (const reading of readings) {
      const section = element('div', undefined, 'reading')
      const ipa = reading.ipa ? `IPA ${reading.ipa}` : undefined
      const documented = reading.reading ? `文献上の読み ${reading.reading}` : undefined
      if (ipa || documented) {
        section.append(element('p', [ipa, documented].filter(Boolean).join(' · '), 'reading-value'))
      }
      const audio = sources.find(({ id }) => id === reading.audioSourceId)
      if (audio) section.append(sourceLink(audio))
      section.append(provenance(reading.status, reading.sourceIds, sources))
      for (const rendering of reading.renderings) {
        const value = element('p', 'カタカナ ', 'reading-value')
        localized(value, rendering.text, rendering.languageTag)
        section.append(value, provenance(rendering.status, rendering.sourceIds, sources))
      }
      if (reading.renderings.length === 0) section.append(element('p', 'カタカナ音写は未収録です。', 'muted'))
      entry.append(section)
    }
    for (const explanation of name.explanations ?? []) {
      const note = element('div', undefined, 'reading')
      const english = element('p', explanation.text.en, 'muted')
      english.lang = 'en'
      note.append(
        element('h4', explanationText[explanation.kind]),
        element('p', explanation.text.ja),
        english,
        provenance(explanation.status, explanation.sourceIds, sources),
      )
      entry.append(note)
    }
    body.append(entry)
  }

  const credits = element('details', undefined, 'source-details')
  credits.append(element('summary', '出典とライセンス'))
  const items = element('ul')
  for (const source of sources) {
    const item = element('li')
    item.append(sourceLink(source))
    if (source.usage === 'redistribution') {
      const license = element('a', source.license)
      license.href = source.termsUrl
      item.append(' · ', license, element('p', source.attribution, 'muted'))
    }
    items.append(item)
  }
  credits.append(items)
  body.append(credits)
  return body
}

export function renderDetails(panel: HTMLElement, country: Country, record?: AtlasPlace) {
  const title = element('div', undefined, 'country-title')
  const heading = element('h2')
  heading.id = 'country-heading'
  const japanese = record && resolveLabel(record, 'japanese')
  const english = record && resolveLabel(record, 'english')
  const endonym = record && resolveLabel(record, 'endonym')
  const main = japanese ?? english ?? endonym
  if (main) localized(heading, main.text, main.languageTag)
  else localized(heading, country.properties.name, 'en')
  title.append(heading)
  if (japanese && english) {
    const subtitle = element('p', undefined, 'muted')
    localized(subtitle, english.text, english.languageTag)
    title.append(subtitle)
  }
  panel.replaceChildren(
    title,
    record ? knownDetails(record) : element('p', 'この国・地域の地名データは未収録です。', 'muted'),
  )
}
