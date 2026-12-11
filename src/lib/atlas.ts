import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import type { publicPlace } from './place-data'

export type AtlasPlace = NonNullable<ReturnType<typeof publicPlace>>
export type AtlasData = { schemaVersion: 2; places: AtlasPlace[] }
export type CountryProperties = {
  name: string
  m49: string | null
  isoAlpha2: string | null
  label: [number, number]
}
export type Country = Feature<Polygon | MultiPolygon, CountryProperties> & { id: string }
export type World = Omit<FeatureCollection<Polygon | MultiPolygon, CountryProperties>, 'features'> & {
  features: Country[]
}

export const labelModes = ['endonym', 'katakana', 'japanese', 'english'] as const
export type LabelMode = typeof labelModes[number]

export function matchPlace(country: Country, places: AtlasPlace[]) {
  const { m49, isoAlpha2 } = country.properties
  const candidates = places.filter(({ place }) =>
    (m49 !== null && place.m49 === m49) ||
    (isoAlpha2 !== null && place.isoAlpha2 === isoAlpha2),
  )
  if (candidates.length !== 1) return undefined

  const candidate = candidates[0]
  const place = candidate.place
  // Two known codes must agree. Additional editorial entries need an explicit
  // mapping rather than inheriting the Natural Earth code of another unit.
  if (place.inclusionBasis !== 'm49' ||
    (m49 && place.m49 && m49 !== place.m49) ||
    (isoAlpha2 && place.isoAlpha2 && isoAlpha2 !== place.isoAlpha2)) return undefined
  return candidate
}

export function matchCountries(countries: Country[], places: AtlasPlace[]) {
  const matches = new Map<string, AtlasPlace>()
  const counts = new Map<string, number>()
  for (const country of countries) {
    const match = matchPlace(country, places)
    if (!match) continue
    matches.set(country.id, match)
    counts.set(match.place.id, (counts.get(match.place.id) ?? 0) + 1)
  }
  // A repeated code cannot select between separate geographic units.
  for (const [countryId, match] of matches) {
    if (counts.get(match.place.id) !== 1) matches.delete(countryId)
  }
  return matches
}

export function resolveLabel(record: AtlasPlace, mode: LabelMode) {
  const { defaults, names, pronunciations } = record
  if (mode === 'katakana') {
    const kana = defaults.kana
    if (!kana || !defaults.endonymNameId) return undefined
    return pronunciations.find((reading) =>
      reading.id === kana.pronunciationId && reading.nameId === defaults.endonymNameId,
    )?.renderings.find((rendering) => rendering.id === kana.renderingId)
  }
  const id = {
    endonym: defaults.endonymNameId,
    japanese: defaults.jaNameId,
    english: defaults.enNameId,
  }[mode]
  return names.find((name) => name.id === id)
}
