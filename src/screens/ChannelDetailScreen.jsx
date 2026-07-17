import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'

const CAT = {
  Donation:  { icon: '🎁', color: '#2d6a4f', bg: '#e3ecff' },
  Recycling: { icon: '♻️', color: '#6b5e3e', bg: '#eef4ea' },
  Sell:      { icon: '💰', color: '#b5451b', bg: '#fdeacb' },
  Rent:      { icon: '🔄', color: '#9333EA', bg: '#f5f3ff' },
}

const TIME_SLOTS = [
  '⏰ 10:00 AM – 12:00 PM',
  '⏰ 12:00 PM – 2:00 PM',
  '⏰ 2:00 PM – 4:00 PM',
  '⏰ 4:00 PM – 6:00 PM',
]

// Haversine distance in km
function distKm(a, b) {
  if (!a || !b?.lat) return null
  const R = 6371
  const dLat = (b.lat - a.lat) * Math.PI / 180
  const dLng = (b.lng - a.lng) * Math.PI / 180
  const x = Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return (R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))).toFixed(1)
}

function Badge({ cls, children }) {
  return <span className={`pd-badge ${cls}`}>{children}</span>
}

// ── Leaflet mini-map for a single channel ──────────────────────────────────
function ChannelMiniMap({ channel, userLocation, catColor }) {
  const containerRef = useRef()
  const mapRef = useRef()

  useEffect(() => {
    if (!containerRef.current) return

    let map
    ;(async () => {
      const L = (await import('leaflet')).default
      await import('leaflet/dist/leaflet.css')

      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }

      const center = channel.lat && channel.lng
        ? [channel.lat, channel.lng]
        : userLocation
          ? [userLocation.lat, userLocation.lng]
          : [18.5204, 73.8567]

      map = L.map(containerRef.current, {
        center, zoom: 14,
        zoomControl: false, attributionControl: false,
        dragging: true, scrollWheelZoom: false,
      })

      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
      }).addTo(map)

      // Channel marker (number "1")
      if (channel.lat && channel.lng) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="14" fill="${catColor}" stroke="white" stroke-width="2.5"/>
          <text x="16" y="21" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13" font-weight="800" fill="white">1</text>
        </svg>`
        const icon = L.divIcon({ html: svg, className: '', iconSize: [32, 32], iconAnchor: [16, 16] })
        L.marker([channel.lat, channel.lng], { icon }).addTo(map)
      }

      // User GPS dot
      if (userLocation) {
        const userSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
          <circle cx="11" cy="11" r="10" fill="#2563EB" stroke="white" stroke-width="2.5"/>
          <circle cx="11" cy="11" r="4.5" fill="white"/>
        </svg>`
        const userIcon = L.divIcon({ html: userSvg, className: '', iconSize: [22, 22], iconAnchor: [11, 11] })
        L.marker([userLocation.lat, userLocation.lng], { icon: userIcon, zIndexOffset: 1000 }).addTo(map)

        // Dashed line between user and channel
        if (channel.lat && channel.lng) {
          L.polyline(
            [[userLocation.lat, userLocation.lng], [channel.lat, channel.lng]],
            { color: catColor, weight: 2, dashArray: '6 5', opacity: 0.7 }
          ).addTo(map)

          // Fit both points
          map.fitBounds(
            L.latLngBounds([
              [userLocation.lat, userLocation.lng],
              [channel.lat, channel.lng],
            ]),
            { padding: [40, 40] }
          )
        }
      }

      mapRef.current = map
    })()

    return () => {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }
    }
  }, [channel, userLocation, catColor])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}

// ── Main screen ────────────────────────────────────────────────────────────
export default function ChannelDetailScreen({ channel }) {
  const { analysis, logDisposal, userLocation } = useApp()
  const { push, pop } = useRouter()
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState(null)

  if (!channel) { pop(); return null }

  const c = CAT[channel.category] || CAT.Donation
  const isOpen = !channel.status || channel.status === 'open'
  const dist = distKm(userLocation, channel)
  const hasMap = !!(channel.lat && channel.lng)

  const mapsHref = hasMap
    ? `https://maps.google.com/?q=${channel.lat},${channel.lng}`
    : `https://maps.google.com/?q=${encodeURIComponent(channel.address)}`

  // Contact value for destination summary
  const contact = channel.phone || channel.email || channel.url || '—'

  // City label from userLocation or fallback
  const cityLabel = userLocation?.city || 'Your City'

  function handleCTA() {
    logDisposal(channel, analysis)
    push('Confirmation', { channel })
  }

  // CTA label logic
  let ctaLabel
  if (selectedDate && selectedSlot !== null) {
    ctaLabel = 'Confirm Drop-off Appointment ✓'
  } else if (channel.phone) {
    ctaLabel = 'Call to arrange'
  } else if (channel.url) {
    ctaLabel = 'Visit website'
  } else {
    ctaLabel = 'Get Directions'
  }

  // Channel name truncated for nav strip
  const channelNameShort = channel.name.length > 18
    ? channel.name.slice(0, 17) + '…'
    : channel.name

  return (
    <div className="screen">
      {/* ── scrollable body ── */}
      <div className="scroll">

        {/* 1 · MAP SECTION — flush, no top border-radius */}
        <div className="cd-map-wrap">
          {hasMap
            ? <ChannelMiniMap channel={channel} userLocation={userLocation} catColor={c.color} />
            : (
              <div className="cd-map-placeholder" style={{ background: `linear-gradient(160deg, ${c.color}dd, ${c.color}99)` }}>
                <span style={{ fontSize: 72 }}>{c.icon}</span>
              </div>
            )
          }

          {/* Floating back button */}
          <button className="cd-back-btn" onClick={pop}>‹</button>

          {/* Distance pill */}
          {dist && (
            <div className="cd-distance-pill">
              📍 {dist} km from your location
            </div>
          )}
        </div>

        {/* 2 · NAVIGATION STRIP */}
        <div className="cd-nav-strip">
          <div className="cd-nav-col">
            <div className="cd-nav-label">YOUR LOCATION</div>
            <div className="cd-nav-city">{cityLabel}</div>
          </div>

          <div className="cd-nav-col" style={{ flex: 'none', textAlign: 'center', padding: '0 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="cd-nav-arrow">→</span>
              <div style={{ textAlign: 'center' }}>
                {dist
                  ? <>
                      <div className="cd-nav-dist">{dist}</div>
                      <div className="cd-nav-unit">KM AWAY</div>
                    </>
                  : <div className="cd-nav-unit">NEARBY</div>
                }
              </div>
              <span className="cd-nav-arrow">→</span>
            </div>
          </div>

          <div className="cd-nav-col">
            <div className="cd-nav-label">{c.icon} DROP-OFF</div>
            <div className="cd-nav-city">{channelNameShort}</div>
          </div>
        </div>

        {/* 3 · IDENTITY CARD */}
        <div className="cd-identity-card">
          <div className="pd-name">{channel.name}</div>
          <div className="pd-meta">
            <span style={{ fontSize: 18 }}>{c.icon}</span>
            {' '}
            {channel.subCategory || channel.category}
            {channel.landmark ? ` · ${channel.landmark}` : ''}
            {channel.address ? ` · ${channel.address.split(',').slice(-2, -1)[0]?.trim() || channel.address.split(',')[0]}` : ''}
          </div>

          <div className="pd-badges">
            <Badge cls={isOpen ? 'badge-open' : 'badge-closed'}>
              {isOpen ? '● Accepting now' : '● Not accepting today'}
            </Badge>
            {channel.verified && <Badge cls="badge-verified">Verified ✓</Badge>}
            {channel.model && (
              <Badge cls={/drop/i.test(channel.model) ? 'badge-dropoff' : 'badge-pickup'}>
                {channel.model}
              </Badge>
            )}
          </div>

          {/* Directions row */}
          <div className="cd-directions-row">
            {dist && (
              <span className="cd-green-pill">{dist} km away</span>
            )}
            <a
              className="cd-open-maps-btn"
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Maps ↗
            </a>
          </div>
        </div>

        {/* 4 · TRUST NOTE */}
        {channel.trustNote && (
          <div className="caution" style={{ margin: '0 16px 0' }}>
            {channel.trustNote}
          </div>
        )}

        {/* 5 · DESTINATION SUMMARY TABLE */}
        <div className="cd-dest-card">
          <div className="cd-dest-title">SELECTED DESTINATION</div>
          <div className="cd-dest-row">
            <div className="cd-dest-key">Center Name</div>
            <div className="cd-dest-val">
              {channel.name}{channel.subtitle ? ` — ${channel.subtitle}` : ''}
            </div>
          </div>
          <div className="cd-dest-row">
            <div className="cd-dest-key">Disposal Pathway</div>
            <div className="cd-dest-val">
              {channel.category}{channel.subCategory ? ` — ${channel.subCategory}` : ''}
            </div>
          </div>
          <div className="cd-dest-row">
            <div className="cd-dest-key">Street Address</div>
            <div className="cd-dest-val">{channel.address || '—'}</div>
          </div>
          <div className="cd-dest-row" style={{ borderBottom: 'none' }}>
            <div className="cd-dest-key">Contact</div>
            <div className="cd-dest-val">{contact}</div>
          </div>
        </div>

        {/* 6 · ABOUT */}
        {channel.impact && (
          <div className="pd-section" style={{ margin: '12px 16px 0' }}>
            <div className="pd-section-label">ABOUT</div>
            <p className="pd-section-body" style={{ fontStyle: 'italic' }}>{channel.impact}</p>
          </div>
        )}

        {/* 7 · DROP-OFF SLOT SECTION */}
        {isOpen && (
          <div className="cd-slot-card">
            <div className="cd-slot-title">Lock Drop-off Date &amp; Time Slot</div>

            <div className="cd-slot-sublabel">SELECT DATE</div>
            <input
              type="date"
              className="cd-date-input"
              value={selectedDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={e => {
                setSelectedDate(e.target.value)
                setSelectedSlot(null)
              }}
            />

            <div className="cd-slot-sublabel">SELECT AVAILABLE WINDOW</div>
            <div className="cd-time-grid">
              {TIME_SLOTS.map((slot, i) => (
                <button
                  key={slot}
                  className={`cd-time-btn${selectedSlot === i ? ' on' : ''}`}
                  onClick={() => setSelectedSlot(selectedSlot === i ? null : i)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bottom spacer so footer doesn't cover content */}
        <div style={{ height: 100 }} />
      </div>

      {/* ── sticky footer ── */}
      <div className="screen-footer">
        <button
          className="btn btn-green"
          disabled={!isOpen}
          onClick={handleCTA}
        >
          {ctaLabel}
        </button>
        {!isOpen && (
          <div className="footer-note" style={{ color: 'var(--coral)' }}>
            Not accepting today — check back soon
          </div>
        )}
      </div>
    </div>
  )
}
