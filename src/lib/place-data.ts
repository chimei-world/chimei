import { readFileSync, readdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import schema from '../../data/place.schema.json' with { type: 'json' }

type Publication =
  | { basis: 'factual' | 'original' | 'pending' | 'restricted'; reason: string }
  | { basis: 'licensed'; rightsSourceId: string }

type Evidence = { sourceIds: string[]; publication: Publication }
type Editorial = Evidence & { status: 'draft' | 'provisional' | 'reviewed' }
type Place = Evidence & {
  id: string
  inclusionBasis: 'm49' | 'explicit_addition'
  m49?: string
  isoAlpha2?: string
  scopeNote?: string
}
type Name = Editorial & {
  id: string
  text: string
  languageTag: string
  roles: ('common' | 'endonym')[]
  form?: 'short' | 'long'
  usageNote?: string
  explanations?: (Editorial & {
    kind: 'meaning' | 'etymology' | 'naming_history'
    text: { ja: string; en: string }
  })[]
}
type Rendering = Editorial & { id: string; text: string; languageTag: 'ja-Kana' }
type Pronunciation = Editorial & {
  id: string
  nameId: string
  method: 'documented_reading' | 'source_ipa' | 'source_audio' | 'transcribed_audio'
  ipa?: string
  reading?: string
  audioSourceId?: string
  languageTag?: string
  renderings: Rendering[]
}
type Source = { id: string; title: string; url: string; accessedOn: string } & (
  | { usage: 'reference' }
  | { usage: 'redistribution'; license: string; termsUrl: string; attribution: string }
)
type Defaults = {
  jaNameId: string
  enNameId: string
  endonymNameId?: string
  kana?: { pronunciationId: string; renderingId: string }
  endonymReason?: string
  pronunciationReason?: string
}

type PlaceRecord = {
  schemaVersion: 2
  place: Place
  names: Name[]
  pronunciations: Pronunciation[]
  sources: Source[]
  defaults: Defaults
}

const ajv = new Ajv2020({ allErrors: true })
addFormats(ajv)
const validateShape = ajv.compile<PlaceRecord>(schema)

const evidenceFor = (record: Pick<PlaceRecord, 'place' | 'names' | 'pronunciations'>): Evidence[] => [
  record.place,
  ...record.names,
  ...record.names.flatMap((name) => name.explanations ?? []),
  ...record.pronunciations,
  ...record.pronunciations.flatMap((reading) => reading.renderings),
]

function recordIds(record: PlaceRecord) {
  return [
    record.place,
    ...record.names,
    ...record.pronunciations,
    ...record.pronunciations.flatMap((reading) => reading.renderings),
    ...record.sources,
  ].map(({ id }) => id)
}

function languageOf(tag: string) {
  return new Intl.Locale(tag).language
}

function validateReferences(record: PlaceRecord) {
  const { place, names, pronunciations, sources, defaults } = record
  const namesById = new Map(names.map((name) => [name.id, name]))
  const sourcesById = new Map(sources.map((source) => [source.id, source]))

  if (place.inclusionBasis === 'm49' && !place.m49) {
    throw new Error('M49 entries require an m49 code')
  }
  if (place.inclusionBasis === 'explicit_addition' && !place.scopeNote) {
    throw new Error('Explicit additions require a scopeNote')
  }

  for (const value of evidenceFor(record)) {
    for (const sourceId of value.sourceIds) {
      if (!sourcesById.has(sourceId)) throw new Error(`Unknown source: ${sourceId}`)
    }
    if (value.publication.basis === 'licensed') {
      const { rightsSourceId } = value.publication
      if (!value.sourceIds.includes(rightsSourceId) ||
        sourcesById.get(rightsSourceId)?.usage !== 'redistribution') {
        throw new Error(`Licensed data requires a cited redistribution source: ${rightsSourceId}`)
      }
    }
  }

  for (const name of names) languageOf(name.languageTag)
  for (const reading of pronunciations) {
    const name = namesById.get(reading.nameId)
    if (!name) throw new Error(`Unknown pronunciation name: ${reading.nameId}`)
    if (reading.languageTag && languageOf(reading.languageTag) !== languageOf(name.languageTag)) {
      throw new Error(`Pronunciation language differs from its name: ${reading.id}`)
    }
    if (reading.audioSourceId && !reading.sourceIds.includes(reading.audioSourceId)) {
      throw new Error(`Audio source must be cited by the pronunciation: ${reading.id}`)
    }
    const methodEvidence = {
      documented_reading: reading.reading,
      source_ipa: reading.ipa,
      source_audio: reading.audioSourceId,
      transcribed_audio: reading.ipa && reading.audioSourceId,
    }
    if (!methodEvidence[reading.method]) {
      throw new Error(`Missing evidence for pronunciation method: ${reading.id}`)
    }
  }

  for (const [language, id] of [['ja', defaults.jaNameId], ['en', defaults.enNameId]]) {
    const name = namesById.get(id)
    if (!name?.roles.includes('common') || languageOf(name.languageTag) !== language) {
      throw new Error(`Invalid ${language} default common name: ${id}`)
    }
  }
  if (defaults.endonymNameId &&
    (!namesById.get(defaults.endonymNameId)?.roles.includes('endonym') || !defaults.endonymReason)) {
    throw new Error('Default endonym must refer to a local endonym and have a selection reason')
  }
  if (!defaults.endonymNameId && defaults.endonymReason) {
    throw new Error('Endonym selection reason requires a default endonym')
  }
  if (defaults.kana) {
    const { pronunciationId, renderingId } = defaults.kana
    const reading = pronunciations.find(({ id }) => id === pronunciationId)
    if (!reading || reading.nameId !== defaults.endonymNameId ||
      !reading.renderings.some(({ id }) => id === renderingId) || !defaults.pronunciationReason) {
      throw new Error('Default kana must select a rendering of the default endonym and have a reason')
    }
  } else if (defaults.pronunciationReason) {
    throw new Error('Pronunciation selection reason requires a default kana')
  }
}

export function loadPlaces(directory = pathToFileURL(resolve('data/places') + sep)) {
  const ids = new Set<string>()
  const m49Codes = new Set<string>()
  const isoCodes = new Set<string>()
  const files = readdirSync(directory).filter((file) => file.endsWith('.json')).sort()
  if (files.length === 0) throw new Error('No place JSON files found')

  return files.map((file) => {
    try {
      const record: unknown = JSON.parse(readFileSync(new URL(file, directory), 'utf8'))
      if (!validateShape(record)) {
        throw new Error(ajv.errorsText(validateShape.errors, { separator: '\n' }))
      }
      if (file !== `${record.place.id}.json`) throw new Error('Filename must match place.id')
      for (const id of recordIds(record)) {
        if (ids.has(id)) throw new Error(`Duplicate ID: ${id}`)
        ids.add(id)
      }
      for (const [code, seen] of [[record.place.m49, m49Codes], [record.place.isoAlpha2, isoCodes]] as const) {
        if (!code) continue
        if (seen.has(code)) throw new Error(`Duplicate country code: ${code}`)
        seen.add(code)
      }
      validateReferences(record)
      return record
    } catch (error) {
      throw new Error(`${file}: ${error instanceof Error ? error.message : error}`, { cause: error })
    }
  })
}

function publishable({ publication, status }: Evidence & { status?: Editorial['status'] }) {
  return status !== 'draft' && publication.basis !== 'pending' && publication.basis !== 'restricted'
}

export function publicPlace(record: PlaceRecord) {
  if (!publishable(record.place)) return undefined

  const names = record.names.filter(publishable).map((name) => ({
    ...name,
    explanations: name.explanations?.filter(publishable),
  }))
  const nameIds = new Set(names.map(({ id }) => id))
  const { jaNameId, enNameId, endonymNameId, kana } = record.defaults

  const pronunciations = record.pronunciations
    .filter((reading) => nameIds.has(reading.nameId) && publishable(reading))
    .map((reading) => ({ ...reading, renderings: reading.renderings.filter(publishable) }))
  const publicEndonym = endonymNameId && nameIds.has(endonymNameId) ? endonymNameId : undefined
  const publicKana = publicEndonym && kana && pronunciations
    .find(({ id }) => id === kana.pronunciationId)?.renderings.some(({ id }) => id === kana.renderingId)
    ? kana
    : undefined

  const output = {
    ...record,
    names,
    pronunciations,
    defaults: {
      jaNameId: nameIds.has(jaNameId) ? jaNameId : undefined,
      enNameId: nameIds.has(enNameId) ? enNameId : undefined,
      endonymNameId: publicEndonym,
      kana: publicKana,
    },
  }
  const usedSources = new Set(evidenceFor(output).flatMap(({ sourceIds }) => sourceIds))
  return { ...output, sources: record.sources.filter(({ id }) => usedSources.has(id)) }
}
