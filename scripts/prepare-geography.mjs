import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const input = process.argv[2]
if (!input) throw new Error('Usage: node scripts/prepare-geography.mjs <Natural Earth GeoJSON>')
const { features } = JSON.parse(readFileSync(input, 'utf8'))
const countries = features.map(({ geometry, properties }) => {
  const { NE_ID, ADMIN, UN_A3, ISO_A2, LABEL_X, LABEL_Y } = properties
  return {
    type: 'Feature',
    id: String(NE_ID),
    properties: {
      name: ADMIN,
      m49: /^\d{3}$/.test(UN_A3) ? UN_A3 : null,
      isoAlpha2: /^[A-Z]{2}$/.test(ISO_A2) ? ISO_A2 : null,
      label: [LABEL_X, LABEL_Y],
    },
    geometry,
  }
})
mkdirSync('public/geography', { recursive: true })
writeFileSync('public/geography/world.geojson', `{"type":"FeatureCollection","features":[\n${countries.map((feature) => JSON.stringify(feature)).join(',\n')}\n]}\n`)
