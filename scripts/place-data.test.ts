import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import { loadPlaces, publicPlace } from '../src/lib/place-data.ts'

type Record = ReturnType<typeof loadPlaces>[number]

function loadFixture(...records: Record[]) {
  const folder = mkdtempSync(join(tmpdir(), 'chimei-data-'))
  try {
    for (const record of records) {
      writeFileSync(join(folder, `${record.place.id}.json`), JSON.stringify(record))
    }
    return loadPlaces(pathToFileURL(folder + sep))
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

const citation: Record['sources'][number] = {
  id: 's-test-reference',
  title: 'Test fact reference',
  url: 'https://example.com/reference',
  accessedOn: '2026-12-11',
  usage: 'reference',
}
const rights: Record['sources'][number] = {
  id: 's-test-license',
  title: 'Test dataset',
  url: 'https://example.com/dataset',
  accessedOn: '2026-12-11',
  usage: 'redistribution',
  license: 'Test-only license',
  termsUrl: 'https://example.com/terms',
  attribution: 'Test-only attribution',
}

function fixture(): Record {
  const fact = {
    sourceIds: [citation.id],
    publication: { basis: 'factual' as const, reason: 'Individually verified test fact' },
  }
  const editorialFact = { ...fact, status: 'reviewed' as const }
  return {
    schemaVersion: 2,
    place: { id: 'p-test', inclusionBasis: 'm49', m49: '999', ...fact },
    names: [
      { id: 'n-test-ja', text: 'テスト', languageTag: 'ja', roles: ['common', 'endonym'], ...editorialFact },
      { id: 'n-test-en', text: 'Testland', languageTag: 'en', roles: ['common'], ...editorialFact },
    ],
    pronunciations: [{
      id: 'r-test',
      nameId: 'n-test-ja',
      method: 'source_ipa',
      ipa: '/test/',
      status: 'reviewed',
      sourceIds: [rights.id],
      publication: { basis: 'licensed', rightsSourceId: rights.id },
      renderings: [{
        id: 'r-test-kana',
        text: 'テストー',
        languageTag: 'ja-Kana',
        status: 'provisional',
        sourceIds: [rights.id],
        publication: { basis: 'original', reason: 'Test-only rendering based on recorded IPA' },
      }],
    }],
    sources: [{ ...citation }, { ...rights }],
    defaults: {
      jaNameId: 'n-test-ja',
      enNameId: 'n-test-en',
      endonymNameId: 'n-test-ja',
      kana: { pronunciationId: 'r-test', renderingId: 'r-test-kana' },
      endonymReason: 'Fixture default name',
      pronunciationReason: 'Fixture default reading',
    },
  }
}

test('validation rejects unknown references, invalid states, and conflicting IDs', () => {
  const missingSource = fixture()
  missingSource.names[0].sourceIds = ['s-missing']
  assert.throws(() => loadFixture(missingSource), /Unknown source/)

  const unknownState = fixture()
  Object.assign(unknownState.names[0], { status: 'unknown' })
  assert.throws(() => loadFixture(unknownState), /\/status/)

  const otherPlace = fixture()
  otherPlace.place.id = 'p-duplicate'
  assert.throws(() => loadFixture(fixture(), otherPlace), /Duplicate ID/)
})

test('default kana must belong to the selected pronunciation of the default endonym', () => {
  const wrongReading = fixture()
  wrongReading.defaults.kana!.renderingId = 'r-missing'
  assert.throws(() => loadFixture(wrongReading), /Default kana/)

  const wrongName = fixture()
  wrongName.pronunciations[0].nameId = wrongName.defaults.enNameId
  assert.throws(() => loadFixture(wrongName), /Default kana/)
})

test('licensed data requires a cited source with reuse terms and attribution', () => {
  const record = fixture()
  const reading = record.pronunciations[0]
  reading.sourceIds = [citation.id]
  reading.publication = { basis: 'licensed', rightsSourceId: citation.id }
  assert.throws(() => loadFixture(record), /Licensed data requires a cited redistribution source/)

  reading.publication = { basis: 'licensed', rightsSourceId: rights.id }
  assert.throws(() => loadFixture(record), /Licensed data requires a cited redistribution source/)

  reading.sourceIds = [rights.id]
  Object.assign(record.sources[1], { attribution: '' })
  assert.throws(() => loadFixture(record), /\/attribution/)
})

test('public export accepts facts, original work and licensed data with citations', () => {
  const record = fixture()
  const active = publicPlace(loadFixture(record)[0])
  assert.equal(active?.place.publication.basis, 'factual')
  assert.equal(active?.pronunciations[0].renderings[0].publication.basis, 'original')
  assert.deepEqual(active?.defaults.kana, record.defaults.kana)
  assert.deepEqual(active?.sources, [citation, rights])
})

test('draft, pending and restricted values are pruned without hiding unrelated facts', () => {
  const record = fixture()
  record.pronunciations[0].renderings[0].status = 'draft'
  record.names[1].publication = { basis: 'restricted', reason: 'Fixture restriction' }
  let filtered = publicPlace(loadFixture(record)[0])!
  assert.equal(filtered.defaults.enNameId, undefined)
  assert.equal(filtered.defaults.jaNameId, 'n-test-ja')
  assert.equal(filtered.defaults.kana, undefined)
  assert.deepEqual(filtered.pronunciations[0].renderings, [])

  record.pronunciations[0].publication = { basis: 'pending', reason: 'Fixture review pending' }
  filtered = publicPlace(loadFixture(record)[0])!
  assert.equal(filtered.place.id, 'p-test')
  assert.deepEqual(filtered.pronunciations, [])
  assert.deepEqual(filtered.sources, [citation])
  assert.doesNotMatch(JSON.stringify(filtered), /Testland|テストー|Fixture restriction|pronunciationReason/)

  record.names[0].publication = { basis: 'pending', reason: 'Fixture review pending' }
  filtered = publicPlace(loadFixture(record)[0])!
  assert.deepEqual(filtered.names, [])
  assert.deepEqual(JSON.parse(JSON.stringify(filtered.defaults)), {})

  record.place.publication = { basis: 'pending', reason: 'Fixture review pending' }
  assert.equal(publicPlace(loadFixture(record)[0]), undefined)
})
