import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const CAT_COLOR = {
  Donation:  '#2d6a4f',
  Recycling: '#6b5e3e',
  Sell:      '#b5451b',
  Rent:      '#9333EA',
}

function makeNumberIcon(num, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2.5"/>
    <text x="16" y="21" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="${num > 9 ? 11 : 13}" font-weight="800" fill="white">${num}</text>
  </svg>`
  return L.divIcon({ html: svg, className: '', iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -18] })
}

function makeUserIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
    <circle cx="11" cy="11" r="10" fill="#2563EB" stroke="white" stroke-width="2.5"/>
    <circle cx="11" cy="11" r="4.5" fill="white"/>
  </svg>`
  return L.divIcon({ html: svg, className: '', iconSize: [22, 22], iconAnchor: [11, 11] })
}

const CITY_CENTER = {
  Pune:      [18.5204, 73.8567],
  Bengaluru: [12.9716, 77.5946],
  Mumbai:    [19.0760, 72.8777],
}

export default function ChannelMap({ channels, city, userLocation, onSelect }) {
  const containerRef = useRef()
  const mapRef = useRef()

  const mappable = channels.filter(ch => ch.lat && ch.lng)

  useEffect(() => {
    if (!containerRef.current) return
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }

    const center = userLocation
      ? [userLocation.lat, userLocation.lng]
      : CITY_CENTER[city] || CITY_CENTER['Pune']

    const map = L.map(containerRef.current, {
      center, zoom: 12,
      zoomControl: false, attributionControl: false,
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(map)
    L.control.zoom({ position: 'bottomright' }).addTo(map)

    // User location dot + dashed radius circle
    if (userLocation) {
      L.marker([userLocation.lat, userLocation.lng], { icon: makeUserIcon(), zIndexOffset: 1000 }).addTo(map)
      L.circle([userLocation.lat, userLocation.lng], {
        radius: 5000,
        color: '#2563EB', fillColor: '#2563EB', fillOpacity: 0.06,
        weight: 1.5, dashArray: '7 5',
      }).addTo(map)
    }

    // Numbered channel markers
    mappable.forEach((ch, i) => {
      const color = CAT_COLOR[ch.category] || '#3a6351'
      L.marker([ch.lat, ch.lng], { icon: makeNumberIcon(i + 1, color) })
        .addTo(map)
        .bindPopup(`
          <div style="font-family:-apple-system,sans-serif;min-width:155px;padding:2px 0">
            <div style="font-size:12.5px;font-weight:800;color:#1f2a24;margin-bottom:2px">${ch.name}</div>
            <div style="font-size:11px;color:#8b978c;margin-bottom:9px">${ch.subtitle}</div>
            <button data-id="${ch.id}" style="width:100%;padding:8px;background:${color};color:white;border:none;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit">View details →</button>
          </div>
        `, { maxWidth: 190 })
        .on('popupopen', () => {
          setTimeout(() => {
            const btn = document.querySelector(`[data-id="${ch.id}"]`)
            if (btn) btn.onclick = () => onSelect(ch)
          }, 0)
        })
    })

    // Fit to include user + markers
    const pts = [...mappable.map(ch => [ch.lat, ch.lng])]
    if (userLocation) pts.push([userLocation.lat, userLocation.lng])
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [32, 32] })
    else if (pts.length === 1) map.setView(pts[0], 14)

    mapRef.current = map
    return () => { map.remove(); mapRef.current = null }
  }, [channels, city, userLocation])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}
