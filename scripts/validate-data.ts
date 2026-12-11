import { loadPlaces } from '../src/lib/place-data.ts'

try {
  const places = loadPlaces()
  console.log(`Validated ${places.length} place records.`)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
