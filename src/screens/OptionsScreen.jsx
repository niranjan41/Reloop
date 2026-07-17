import { useState, Suspense, lazy } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'
import { getRecommendedPaths, getChannelsByPath } from '../data/channels.js'

const ChannelMap = lazy(() => import('../components/ChannelMap.jsx'))

const FALLBACK = [
  {path:'Donation',icon:'🤝',color:'#2d6a4f',bg:'#e3ecff',confidence:'High'},
  {path:'Recycling',icon:'♻️',color:'#6b5e3e',bg:'#eef4ea',confidence:'High'},
  {path:'Sell',icon:'💰',color:'#b5451b',bg:'#fdeacb',confidence:'Medium'},
  {path:'Rent',icon:'🔄',color:'#7C3AED',bg:'#f5f3ff',confidence:'Medium'},
]

const PREMIUM_BRANDS = new Set(['Zara',"Levi's",'Nike','Adidas','Puma','Uniqlo','H&M'])

const PATH_TITLE = { Donation:'Donate Nearby', Recycling:'Recycle Nearby', Sell:'Resell Options', Rent:'Rent Options' }
const PATH_LABEL = { Donation:'DONATE', Recycling:'RECYCLE', Sell:'SELL', Rent:'RENT' }
const PATH_COLOR = { Donation:'#2d6a4f', Recycling:'#6b5e3e', Sell:'#b5451b', Rent:'#7C3AED' }
const PATH_ICON  = { Donation:'🎁', Recycling:'♻️', Sell:'💲', Rent:'🔄' }

function distKm(a, b) {
  if (!a || !b?.lat) return null
  const R = 6371, dLat = (b.lat-a.lat)*Math.PI/180, dLng = (b.lng-a.lng)*Math.PI/180
  const x = Math.sin(dLat/2)**2 + Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2
  return (R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x))).toFixed(1)
}

const LEGEND = [
  { color:'#2563EB', label:'You Are Here' },
  { color:'#2d6a4f', label:'Donate Hub' },
  { color:'#b5451b', label:'Resale Store' },
  { color:'#6b5e3e', label:'Recycle Scrap' },
]

function ResaleEstimate({ analysis }) {
  if (!analysis) return null
  const { brand, condition } = analysis
  const isPremium = PREMIUM_BRANDS.has(brand)
  let low = 150, high = 350
  if (isPremium) { low = 400; high = 900 }
  if (condition === 'Excellent') { low = Math.round(low*1.3); high = Math.round(high*1.3) }
  if (condition === 'Fair')      { low = Math.round(low*0.7); high = Math.round(high*0.7) }
  if (condition === 'Damaged')   { low = 50; high = 120 }
  return (
    <div className="resale-est">
      <div className="resale-est-label">Estimated resale value</div>
      <div className="resale-est-value">₹{low} – ₹{high}</div>
      <div className="resale-est-note">{isPremium ? 'Branded pieces in good condition typically sell within 2 weeks.' : 'Unbranded pieces sell slower — price lower to move fast.'}</div>
    </div>
  )
}

export default function OptionsScreen() {
  const { analysis, city, userLocation: userLoc } = useApp()
  const { push, pop, current } = useRouter()
  const paths = analysis ? getRecommendedPaths(analysis) : FALLBACK
  const [active, setActive] = useState(current.params?.defaultPath || paths[0]?.path)

  const allChannels = getChannelsByPath(active, city)
  // Sort by distance if we have GPS
  const channels = userLoc
    ? [...allChannels].sort((a, b) => {
        const da = distKm(userLoc, a), db = distKm(userLoc, b)
        if (da === null && db === null) return 0
        if (da === null) return 1
        if (db === null) return -1
        return parseFloat(da) - parseFloat(db)
      })
    : allChannels

  const mappable = channels.filter(ch => ch.lat && ch.lng)
  const activeColor = PATH_COLOR[active] || '#3a6351'

  return (
    <div className="screen">
      <div className="screen-header">
        <button className="back-btn" onClick={pop}>‹</button>
        <div className="hdr-title" style={{textAlign:'center'}}>{PATH_TITLE[active] || 'Options'}</div>
        <div style={{width:36}}/>
      </div>

      {/* Path tabs */}
      <div className="tabs-bar">
        <div className="tabs-inner">
          {paths.map((p, i) => (
            <button key={p.path}
              className={`ptab ${active===p.path?'on':''}`}
              style={active===p.path ? {background: p.bg || '#eee', borderColor: p.bg || '#eee', color: PATH_COLOR[p.path]} : {}}
              onClick={() => setActive(p.path)}>
              {i === 0 && <div className="rec-dot"/>}
              {p.icon} {p.path}
            </button>
          ))}
        </div>
      </div>

      <div className="scroll">
        {/* ── MAP (always shown, compact) ── */}
        {mappable.length > 0 && (
          <div className="opt-map-wrap">
            <Suspense fallback={<div className="opt-map-loading">Loading map…</div>}>
              <ChannelMap
                channels={channels}
                city={city}
                userLocation={userLoc}
                onSelect={ch => push('ChannelDetail', { channel: ch })}
              />
            </Suspense>
            {/* Legend strip */}
            <div className="map-legend-strip">
              {LEGEND.map(l => (
                <div key={l.label} className="map-legend-item">
                  <span className="map-legend-dot" style={{background: l.color}}/>
                  <span>{l.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Proximity heading ── */}
        <div className="proximity-head">
          <div>
            <div className="proximity-title">
              {userLoc ? 'Proximity Matches from Live GPS' : `Options in ${city}`}
            </div>
          </div>
          <div className="proximity-rank">Top {Math.min(channels.length, 3)} Ranked<br/>Pathways</div>
        </div>

        {active === 'Sell' && <ResaleEstimate analysis={analysis}/>}

        {active === 'Donation' && (
          <div className="trust-banner" style={{margin:'0 16px 8px'}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3.5v5c0 4.6-3 8.4-7 9.5-4-1.1-7-4.9-7-9.5v-5L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            Verified partners publish where garments actually end up.
          </div>
        )}
        {active === 'Recycling' && (
          <div className="trust-banner warn" style={{margin:'0 16px 8px'}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M10.3 3.9L2.6 17a2 2 0 001.7 3h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>
            ~75% of unverified "recycled" garments end up in landfill. Prefer verified partners.
          </div>
        )}

        {/* ── Channel cards ── */}
        {channels.length === 0 ? (
          <div className="empty-state">
            <div className="empty-title">None in {city} yet</div>
            <div className="empty-body">Try another option or check back soon.</div>
          </div>
        ) : (
          <div className="ch-list">
            {channels.map((ch, i) => {
              const isPrimary = i === 0
              const km = distKm(userLoc, ch)
              const catColor = PATH_COLOR[ch.category] || '#3a6351'
              return (
                <div key={ch.id} className={`opt-card ${isPrimary ? 'opt-card-primary' : ''}`}
                  style={isPrimary ? {borderColor: activeColor} : {}}>

                  {/* Card header row */}
                  <div className="opt-card-head">
                    <div className="opt-card-rank" style={{color: activeColor}}>
                      {isPrimary ? '★ PRIMARY RECOMMENDATION' : '○ ALTERNATIVE OPTION'}
                    </div>
                    <div className="opt-card-cat-badge" style={{background: catColor}}>
                      {PATH_ICON[ch.category]} {PATH_LABEL[ch.category]}
                    </div>
                  </div>

                  {/* Name + subtitle */}
                  <div className="opt-card-name">{ch.name}{ch.subtitle !== ch.name ? ` — ${ch.subtitle.replace(ch.name,'').trim().replace(/^—\s*/,'')}` : ''}</div>
                  <div className="opt-card-sub">
                    {ch.subCategory}
                    {!ch.verified && <span className="opt-synth-badge">Synthetic Data</span>}
                    {ch.verified && <span className="opt-verified-badge">✓ Verified Partner</span>}
                  </div>

                  {/* Address */}
                  {(ch.lat || ch.address) && (
                    <div className="opt-card-addr">
                      📍 {ch.lat ? ch.address.split(',').slice(0,2).join(',') : ch.address.split('—')[0].trim()}
                    </div>
                  )}

                  {/* Impact blurb */}
                  <div className="opt-card-impact">{ch.impact}</div>

                  {/* Trust note */}
                  {ch.trustNote && (
                    <div className="ch-trust-note" style={{margin:'8px 0 0'}}>{ch.trustNote}</div>
                  )}

                  {/* Footer: distance + CTA */}
                  <div className="opt-card-foot">
                    {km && <span className="opt-card-dist">📍 {km} km away</span>}
                    <button
                      className="opt-card-cta"
                      style={isPrimary ? {background: activeColor, color:'white'} : {}}
                      onClick={() => push('ChannelDetail', { channel: ch })}
                    >
                      Select &amp; Schedule →
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        <div style={{height:28}}/>
      </div>
    </div>
  )
}
