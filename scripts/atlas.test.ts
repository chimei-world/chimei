import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { labelModes, matchCountries, matchPlace, resolveLabel, type World } from '../src/lib/atlas.ts'
import { loadPlaces, publicPlace } from '../src/lib/place-data.ts'

const world: World = JSON.parse(readFileSync(new URL('../public/geography/world.geojson', import.meta.url), 'utf8'))
const places = loadPlaces().flatMap((record) => publicPlace(record) ?? [])
const matches = matchCountries(world.features, places)

test('Natural Earth features match the four published countries by their M49 codes', () => {
  assert.equal(world.features.length, 177)
  assert.equal(new Set(world.features.map(({ id }) => id)).size, world.features.length)
  const sample = world.features.filter(({ properties }) => ['246', '392', '268', '554'].includes(properties.m49 ?? ''))
  assert.deepEqual(Object.fromEntries(sample.map((country) => [
    country.properties.m49, [country.id, matches.get(country.id)?.place.id],
  ])), {
    '246': ['1159320623', 'p-fi'],
    '392': ['1159320937', 'p-jp'],
    '268': ['1159320779', 'p-ge'],
    '554': ['1159321135', 'p-nz'],
  })
  const canada = world.features.find(({ properties }) => properties.isoAlpha2 === 'CA')!
  assert.equal(matches.has(canada.id), false)
})

test('conflicting and ambiguous geographic codes are not guessed', () => {
  const country = world.features.find(({ properties }) => properties.m49 === '246')!
  const records = structuredClone(places)
  records.find(({ place }) => place.id === 'p-fi')!.place.isoAlpha2 = 'JP'
  assert.equal(matchPlace(country, records), undefined)
  assert.equal(matchCountries([country, { ...country, id: 'duplicate' }], places).size, 0)
})

test('each mode uses its public default, including missing Katakana', () => {
  assert.deepEqual(Object.fromEntries(places.map((place) =>
    [place.place.id, labelModes.map((mode) => resolveLabel(place, mode)?.text)],
  )), {
    'p-fi': ['Suomi', 'スオミ', 'フィンランド', 'Finland'],
    'p-ge': ['საქართველო', 'サカルトヴェロ', 'ジョージア', 'Georgia'],
    'p-jp': ['日本', 'ニホン', '日本', 'Japan'],
    'p-nz': ['Aotearoa', undefined, 'ニュージーランド', 'New Zealand'],
  })
  const restricted = structuredClone(loadPlaces().find(({ place }) => place.id === 'p-fi')!)
  const rendering = restricted.pronunciations[0].renderings[0]
  rendering.publication = { basis: 'restricted', reason: 'Test restriction' }
  const projected = publicPlace(restricted)!
  assert.equal(resolveLabel(projected, 'katakana'), undefined)
  assert.equal(resolveLabel(projected, 'endonym')?.text, 'Suomi')
  assert.equal(JSON.stringify(projected).includes(rendering.id), false)
})

test('public detail data keeps multiple local names and multiple readings distinct', () => {
  const finland = places.find(({ place }) => place.id === 'p-fi')!
  const japan = places.find(({ place }) => place.id === 'p-jp')!
  assert.deepEqual(finland.names.filter(({ roles }) => roles.includes('endonym'))
    .map(({ text, languageTag }) => [text, languageTag]), [['Suomi', 'fi'], ['Finland', 'sv']])
  assert.deepEqual(japan.pronunciations.filter(({ nameId }) => nameId === japan.defaults.endonymNameId)
    .map(({ reading }) => reading), ['にほん', 'にっぽん'])
})
