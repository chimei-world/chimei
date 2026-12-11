import type { APIRoute } from 'astro'
import { loadPlaces, publicPlace } from '../../lib/place-data'

export const GET: APIRoute = () => {
  const places = loadPlaces().flatMap((record) => publicPlace(record) ?? [])
  return new Response(JSON.stringify({ schemaVersion: 1, places }, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
