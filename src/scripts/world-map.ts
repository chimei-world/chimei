import { LngLat, Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { labelModes, matchCountries, resolveLabel, type AtlasData, type LabelMode, type World } from '../lib/atlas'
import { renderDetails } from '../lib/atlas-details'

const atlas = document.querySelector<HTMLElement>('#atlas')
const mapNode = document.querySelector<HTMLElement>('#world-map')
const panel = document.querySelector<HTMLElement>('#country-detail')
const status = document.querySelector<HTMLElement>('#map-status')
const selector = document.querySelector<HTMLSelectElement>('#country-select')
const reset = document.querySelector<HTMLButtonElement>('#world-reset')
const modeButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-label-mode]')]
const fontPanel = document.querySelector<HTMLElement>('#font-test')
const fontTest = new URLSearchParams(location.search).get('font-test') === '1'
const worldBounds: [[number, number], [number, number]] = [[-180, -84], [180, 84]]

async function loadJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`)
  return response.json()
}

async function start() {
  if (!atlas || !mapNode || !panel || !status || !selector || !reset) return
  const { placesUrl, geographyUrl } = atlas.dataset
  if (!placesUrl || !geographyUrl) return
  const [world, data] = await Promise.all([
    loadJson<World>(geographyUrl),
    loadJson<AtlasData>(placesUrl),
  ])
  if (data.schemaVersion !== 2) throw new Error('Unsupported place data version')

  const matches = matchCountries(world.features, data.places)
  const countries = new Map(world.features.map((country) => [country.id, country]))
  let selected: string | undefined
  let mode: LabelMode = 'endonym'

  const options = world.features.map((country) => {
    const record = matches.get(country.id)
    const name = record && resolveLabel(record, 'japanese')
    return new Option(name?.text ?? country.properties.name, country.id)
  }).sort((a, b) => a.text.localeCompare(b.text, 'ja'))
  selector.append(...options)

  let map: MapLibreMap | undefined
  let mapReady = false
  let markers: { marker: Marker; element: HTMLElement; countryId?: string }[] = []
  let pendingLayout = 0

  function layoutLabels() {
    if (pendingLayout) return
    pendingLayout = requestAnimationFrame(() => {
      pendingLayout = 0
      if (!map) return
      const viewport = mapNode!.getBoundingClientRect()
      const visible: { left: number; right: number; top: number; bottom: number }[] = []
      const ordered = [...markers].sort((a, b) =>
        Number(b.countryId !== undefined && b.countryId === selected) -
        Number(a.countryId !== undefined && a.countryId === selected),
      )
      for (const { element, marker } of ordered) {
        const { x } = map.project(marker.getLngLat())
        const { width, top, bottom } = element.getBoundingClientRect()
        const center = Math.max(width / 2 + 4, Math.min(viewport.width - width / 2 - 4, x))
        const left = viewport.left + center - width / 2
        const right = left + width
        element.style.setProperty('--label-shift', `${center - x}px`)
        const overlaps = visible.some((other) =>
          left < other.right + 4 && right > other.left - 4 &&
          top < other.bottom + 4 && bottom > other.top - 4,
        )
        const inside = x >= 0 && x <= viewport.width && right <= viewport.right &&
          top >= viewport.top && bottom <= viewport.bottom
        element.style.visibility = inside && !overlaps ? 'visible' : 'hidden'
        if (inside && !overlaps) visible.push({ left, right, top, bottom })
      }
    })
  }

  function choose(countryId: string) {
    const country = countries.get(countryId)
    if (!country) return
    if (map?.getSource('countries')) {
      if (selected) map.setFeatureState({ source: 'countries', id: selected }, { selected: false })
      map.setFeatureState({ source: 'countries', id: countryId }, { selected: true })
    }
    selected = countryId
    selector!.value = countryId
    renderDetails(panel!, country, matches.get(countryId))
    for (const { element, countryId: id } of markers) {
      if (id) element.setAttribute('aria-pressed', String(id === selected))
    }
    layoutLabels()
  }

  selector.addEventListener('change', () => choose(selector.value))
  selector.disabled = false

  function addMarker(text: string, languageTag: string, position: [number, number], countryId?: string) {
    if (!map) return
    const element = document.createElement(countryId ? 'button' : 'span')
    element.className = 'atlas-label'
    const label = document.createElement('bdi')
    label.lang = languageTag
    label.textContent = text
    element.append(label)
    if (element instanceof HTMLButtonElement && countryId) {
      element.type = 'button'
      element.setAttribute('aria-pressed', String(countryId === selected))
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        choose(countryId)
      })
    }
    if (!countryId) element.dataset.testGlyph = languageTag
    const marker = new Marker({ element, anchor: 'bottom', offset: [0, -5] })
      .setLngLat(position)
      .addTo(map)
    markers.push({ marker, element, countryId })
  }

  function renderLabels() {
    for (const { marker } of markers) marker.remove()
    markers = []
    if (fontTest) {
      fontPanel?.querySelectorAll<HTMLElement>('[data-coordinates]').forEach((specimen) => {
        const [lng, lat] = specimen.dataset.coordinates!.split(',').map(Number)
        const sample = specimen.querySelector('bdi')
        if (sample?.textContent) addMarker(sample.textContent, sample.lang, [lng, lat])
      })
    } else {
      for (const [id, record] of matches) {
        const label = resolveLabel(record, mode)
        const country = countries.get(id)
        if (label && country) addMarker(label.text, label.languageTag, country.properties.label, id)
      }
    }
    layoutLabels()
  }

  if (fontTest && fontPanel) fontPanel.hidden = false

  setWorkerUrl(workerUrl)
  map = new MapLibreMap({
    container: mapNode,
    style: {
      version: 8,
      sources: { countries: { type: 'geojson', data: world } },
      layers: [
        { id: 'ocean', type: 'background', paint: { 'background-color': '#e4eff0' } },
        {
          id: 'land',
          type: 'fill',
          source: 'countries',
          paint: { 'fill-color': ['case', ['boolean', ['feature-state', 'selected'], false], '#63a39a', '#c6d6c9'] },
        },
        {
          id: 'borders',
          type: 'line',
          source: 'countries',
          paint: {
            'line-color': ['case', ['boolean', ['feature-state', 'selected'], false], '#206261', '#f9fcfb'],
            'line-width': ['case', ['boolean', ['feature-state', 'selected'], false], 2, 0.75],
          },
        },
      ],
    },
    bounds: worldBounds,
    fitBoundsOptions: { padding: 12, duration: 0 },
    minZoom: -2,
    maxZoom: 8,
    renderWorldCopies: false,
    // Permit horizontal ocean margins instead of forcing a single copy to fill
    // a wide viewport and cutting off the polar regions in the world view.
    transformConstrain: (center, zoom) => ({
      center: new LngLat(Math.max(-180, Math.min(180, center.lng)), Math.max(-84, Math.min(84, center.lat))),
      zoom: Math.max(-2, Math.min(8, zoom)),
    }),
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    attributionControl: false,
    canvasContextAttributes: { antialias: true },
  })
  map.touchZoomRotate.disableRotation()
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
  reset.addEventListener('click', () => map?.fitBounds(worldBounds, { padding: 12, duration: 0 }))
  map.on('move', layoutLabels)
  map.on('resize', layoutLabels)
  void document.fonts.ready.then(layoutLabels)

  map.on('load', () => {
    mapReady = true
    status.hidden = true
    reset.disabled = false
    if (selected) choose(selected)
    renderLabels()
  })
  map.on('error', () => {
    status.hidden = false
    status.textContent = '地図を描画できませんでした。国・地域の一覧から名称を確認できます。'
  })
  map.on('mouseenter', 'land', () => { if (map) map.getCanvas().style.cursor = 'pointer' })
  map.on('mouseleave', 'land', () => { if (map) map.getCanvas().style.cursor = '' })
  map.on('click', 'land', ({ features }) => {
    const id = features?.[0]?.id
    if (id !== undefined) choose(String(id))
  })

  for (const button of modeButtons) {
    button.disabled = fontTest
    button.addEventListener('click', () => {
      const value = button.dataset.labelMode
      const next = labelModes.find((entry) => entry === value)
      if (!next || next === mode) return
      mode = next
      for (const option of modeButtons) option.setAttribute('aria-pressed', String(option === button))
      if (mapReady) renderLabels()
    })
  }
}

void start().catch((error: unknown) => {
  if (status) {
    status.hidden = false
    status.textContent = selector?.disabled
      ? '地図・地名データを読み込めませんでした。ページを再読み込みしてください。'
      : '地図を描画できませんでした。国・地域の一覧から名称を確認できます。'
  }
  console.error(error)
})
