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

const samples = loadPlaces()
const japan = samples.find(({ place }) => place.id === 'p-jp')!

test('sample records pass validation and remain outside the public export', () => {
  assert.deepEqual(samples.map(({ place }) => place.id), ['p-fi', 'p-ge', 'p-jp', 'p-nz'])
  assert.ok(samples.every((record) => publicPlace(record) === undefined))
})

test('validation rejects unknown references, invalid states, and conflicting IDs', () => {
  const missingSource = structuredClone(japan)
  missingSource.names[0].sourceIds = ['s-missing']
  assert.throws(() => loadFixture(missingSource), /Unknown source/)

  const unknownState = structuredClone(japan)
  Object.assign(unknownState.names[0], { status: 'unknown' })
  assert.throws(() => loadFixture(unknownState), /\/status/)

  const otherPlace = structuredClone(japan)
  otherPlace.place.id = 'p-duplicate'
  assert.throws(() => loadFixture(japan, otherPlace), /Duplicate ID/)
})

test('default kana must belong to the selected pronunciation of the default endonym', () => {
  const wrongReading = structuredClone(japan)
  wrongReading.defaults.kana!.renderingId = wrongReading.pronunciations[1].renderings[0].id
  assert.throws(() => loadFixture(wrongReading), /Default kana/)

  const wrongName = structuredClone(japan)
  wrongName.pronunciations[0].nameId = wrongName.defaults.enNameId
  assert.throws(() => loadFixture(wrongName), /Default kana/)
})

test('public export checks rights, suppresses draft and pending descendants, and keeps citations', () => {
  const record = structuredClone(japan)
  const rights = {
    id: 's-test-rights',
    title: 'Test-only permission',
    url: 'https://example.com/source',
    accessedOn: '2026-12-11',
    usage: 'redistribution',
    license: 'Test-only license',
    termsUrl: 'https://example.com/terms',
    attribution: 'Test-only attribution',
  } as const
  for (const value of [record.place, ...record.names, ...record.pronunciations,
    ...record.pronunciations.flatMap(({ renderings }) => renderings)]) {
    value.sourceIds.push(rights.id)
    value.publication = { status: 'approved', rightsSourceId: rights.id }
  }
  record.sources.push({
    id: rights.id, title: rights.title, url: rights.url, accessedOn: rights.accessedOn, usage: 'reference',
  })
  assert.throws(() => loadFixture(record), /Approval requires a cited redistribution source/)

  record.sources[record.sources.length - 1] = rights
  const active = publicPlace(loadFixture(record)[0])
  assert.deepEqual(active?.defaults.kana, record.defaults.kana)
  assert.ok(active?.sources.some(({ id }) => id === rights.id))

  record.pronunciations[0].renderings[0].status = 'draft'
  record.pronunciations[1].publication = { status: 'pending' }
  const filtered = publicPlace(loadFixture(record)[0])!
  assert.equal(filtered.defaults.kana, undefined)
  assert.equal(filtered.pronunciations.length, 1)
  assert.deepEqual(filtered.pronunciations[0].renderings, [])
  assert.doesNotMatch(JSON.stringify(filtered), /ニホン|ニッポン|pronunciationReason/)
})
