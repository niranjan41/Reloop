import { useState } from 'react'
import { useRouter } from '../App.jsx'

const INITIAL_REQUESTS = [
  {
    id: 'r1', type: 'today', slot: 'Today, 4–6 PM',
    donor: 'Anonymous donor', items: 1,
    garment: 'Zara Jacket', material: 'Cotton-Poly Blend', condition: 'Good',
    image: null, status: 'completed',
  },
  {
    id: 'r2', type: 'dropoff', slot: 'Drop-off · requested 17 Jul',
    donor: 'Pranjal Bag', items: 6,
    garment: 'Unbranded Kurta', material: 'Polyester Blend', condition: 'Good',
    image: null, status: 'confirmed',
  },
  {
    id: 'r3', type: 'dropoff', slot: 'Drop-off · requested 17 Jul',
    donor: 'Pranjal Bag', items: 1,
    garment: 'Unbranded Kurta', material: 'Cotton', condition: 'Good',
    image: null, status: 'delivered',
  },
  {
    id: 'r4', type: 'dropoff', slot: 'Drop-off · requested 17 Jul',
    donor: 'Meera S.', items: 3,
    garment: 'H&M T-shirts', material: 'Cotton', condition: 'Excellent',
    image: null, status: 'pending',
  },
  {
    id: 'r5', type: 'dropoff', slot: 'Drop-off · requested 16 Jul',
    donor: 'Rohan K.', items: 2,
    garment: 'Denim Jeans', material: 'Denim', condition: 'Good',
    image: null, status: 'delivered',
  },
]

const STATUS_CONFIG = {
  pending:   { label: 'Pending',         color: '#D4873A', bg: '#FBF3E8', action: 'Confirm Receipt',    next: 'confirmed'  },
  confirmed: { label: 'Confirmed',       color: '#3a6351', bg: '#EEF4EE', action: 'Mark as Dropped off', next: 'sorted'     },
  sorted:    { label: 'Sorted',          color: '#2563EB', bg: '#EFF6FF', action: 'Mark as Delivered',   next: 'delivered'  },
  delivered: { label: 'Delivered',       color: '#6B7280', bg: '#F3F4F6', action: null,                  next: null         },
  completed: { label: 'Completed ✓',     color: '#6B7280', bg: '#F3F4F6', action: null,                  next: null         },
}

function ProgressDots({ status }) {
  const stages = ['pending', 'confirmed', 'sorted', 'delivered']
  const idx = stages.indexOf(status === 'completed' ? 'delivered' : status)
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center', margin: '10px 0 6px' }}>
      {stages.map((s, i) => (
        <div key={s} style={{
          flex: 1, height: 4, borderRadius: 2,
          background: i <= idx ? '#3a6351' : '#E7E0D1',
          transition: 'background 0.3s',
        }}/>
      ))}
    </div>
  )
}

function RequestCard({ req, onAdvance }) {
  const cfg = STATUS_CONFIG[req.status] || STATUS_CONFIG.pending
  const isDone = req.status === 'completed' || req.status === 'delivered'

  return (
    <div style={{
      background: 'white', borderRadius: 16, overflow: 'hidden',
      border: '1.5px solid #E7E0D1', marginBottom: 10,
    }}>
      {/* Slot pill */}
      <div style={{ padding: '8px 14px 0' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: req.type === 'today' ? '#EEF4EE' : '#F5F1EB',
          borderRadius: 100, padding: '4px 10px',
          fontSize: 11, fontWeight: 600,
          color: req.type === 'today' ? '#2b4530' : '#5c6b60',
        }}>
          {req.type === 'today' ? '🚐' : '📍'} {req.slot}
        </span>
      </div>

      {/* Donor row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px 4px' }}>
        <div style={{
          width: 44, height: 44, background: '#EEF4EE',
          borderRadius: 10, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 20, flexShrink: 0,
        }}>
          {req.image || '👕'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#1f2a24' }}>
            {req.donor} — {req.items} item{req.items > 1 ? 's' : ''}
          </div>
          <div style={{ fontSize: 12, color: '#8b978c', marginTop: 2 }}>
            {req.garment} · {req.material} · {req.condition}
          </div>
        </div>
      </div>

      {/* Progress dots */}
      <div style={{ padding: '0 14px' }}>
        <ProgressDots status={req.status} />
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 14px 12px' }}>
        <span style={{
          fontSize: 12, fontWeight: 600,
          color: cfg.color,
          background: cfg.bg, borderRadius: 8, padding: '3px 10px',
        }}>{cfg.label}</span>
        {cfg.action && (
          <button onClick={() => onAdvance(req.id, cfg.next)} style={{
            background: '#3a6351', color: 'white',
            border: 'none', borderRadius: 10,
            padding: '8px 14px', fontSize: 12, fontWeight: 700,
            cursor: 'pointer',
          }}>{cfg.action}</button>
        )}
      </div>
    </div>
  )
}

export default function PartnerDashboardScreen() {
  const { pop, current } = useRouter()
  const org = current.params?.org || { name: 'Goonj', type: 'NGO', icon: '🤝', address: 'Hadapsar, Pune · 9 AM – 6 PM' }

  const [availability, setAvailability] = useState('Accepting')
  const [pickup, setPickup] = useState(false)
  const [needs, setNeeds] = useState('Winter wear & denim needed')
  const [needsSaved, setNeedsSaved] = useState(true)
  const [requests, setRequests] = useState(INITIAL_REQUESTS)
  const [tab, setTab] = useState('incoming') // 'profile' | 'incoming'

  const total     = requests.length
  const awaiting  = requests.filter(r => r.status === 'pending' || r.status === 'confirmed').length
  const completed = requests.filter(r => r.status === 'delivered' || r.status === 'completed').length

  function advanceStatus(id, next) {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: next } : r))
  }

  const todayRequests  = requests.filter(r => r.type === 'today')
  const dropoffRequests = requests.filter(r => r.type === 'dropoff')

  return (
    <div className="screen" style={{ background: '#EEF4EE' }}>
      {/* Header */}
      <div style={{
        background: 'white', padding: '14px 16px',
        borderBottom: '1px solid #E7E0D1',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={pop} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#3a6351', padding: 0, lineHeight: 1 }}>‹</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div style={{ width: 26, height: 26, background: '#3a6351', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>♻️</div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1f2a24' }}>Reloop <span style={{ color: '#3a6351', fontWeight: 600 }}>Partner</span></span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 9, color: '#8b978c', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Logged in as</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#1f2a24' }}>{org.name}</div>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{
        display: 'flex', background: 'white',
        borderBottom: '1px solid #E7E0D1', flexShrink: 0,
      }}>
        {[
          { id: 'profile',  label: 'My Profile' },
          { id: 'incoming', label: `Incoming (${awaiting})` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '12px 0', border: 'none', background: 'none',
            fontSize: 13, fontWeight: tab === t.id ? 700 : 500,
            color: tab === t.id ? '#3a6351' : '#8b978c',
            borderBottom: tab === t.id ? '2px solid #3a6351' : '2px solid transparent',
            cursor: 'pointer', transition: 'all 0.15s',
          }}>{t.label}</button>
        ))}
      </div>

      <div className="scroll">
        {tab === 'profile' && (
          <div style={{ padding: 16 }}>
            {/* Org card */}
            <div style={{ background: 'white', borderRadius: 16, padding: 16, marginBottom: 12, border: '1.5px solid #E7E0D1' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, background: '#EEF4EE', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{org.icon}</div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: '#1f2a24' }}>{org.name}</div>
                    <div style={{ fontSize: 12, color: '#8b978c' }}>{org.type}</div>
                    <div style={{ fontSize: 12, color: '#8b978c', marginTop: 2 }}>{org.address}</div>
                  </div>
                </div>
                <span style={{ background: '#EEF4EE', color: '#3a6351', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 100, border: '1px solid #C8E6D4', whiteSpace: 'nowrap' }}>Verified ✓</span>
              </div>

              {/* Availability */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#8b978c', marginBottom: 8 }}>Availability Status</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Accepting', 'Limited', 'Paused'].map(s => (
                    <button key={s} onClick={() => setAvailability(s)} style={{
                      flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 12, fontWeight: 600,
                      cursor: 'pointer', border: '1.5px solid',
                      borderColor: availability === s
                        ? (s === 'Accepting' ? '#3a6351' : s === 'Limited' ? '#D4873A' : '#dc2626')
                        : '#E7E0D1',
                      background: availability === s
                        ? (s === 'Accepting' ? '#EEF4EE' : s === 'Limited' ? '#FBF3E8' : '#FEE2E2')
                        : 'white',
                      color: availability === s
                        ? (s === 'Accepting' ? '#3a6351' : s === 'Limited' ? '#D4873A' : '#dc2626')
                        : '#8b978c',
                    }}>
                      {s === 'Accepting' ? '🟢' : s === 'Limited' ? '🟡' : '🔴'} {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pickup toggle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#4a5e52', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Pickup Available</span>
                <div onClick={() => setPickup(p => !p)} style={{
                  width: 44, height: 24, borderRadius: 12, position: 'relative', cursor: 'pointer',
                  background: pickup ? '#3a6351' : '#E7E0D1', transition: 'background 0.2s',
                }}>
                  <div style={{
                    position: 'absolute', top: 3, left: pickup ? 23 : 3,
                    width: 18, height: 18, borderRadius: '50%', background: 'white',
                    transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                  }}/>
                </div>
              </div>

              {/* Current needs */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#8b978c', marginBottom: 6 }}>Currently Needs (shown to donors)</div>
                <textarea
                  value={needs}
                  onChange={e => { setNeeds(e.target.value); setNeedsSaved(false) }}
                  rows={2}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 10,
                    border: '1.5px solid #E7E0D1', fontSize: 13, color: '#1f2a24',
                    resize: 'none', outline: 'none', background: '#FAFAF8',
                    fontFamily: 'inherit',
                  }}
                />
                <button onClick={() => setNeedsSaved(true)} style={{
                  width: '100%', marginTop: 8, padding: '12px',
                  background: needsSaved ? '#8b978c' : '#3a6351',
                  color: 'white', border: 'none', borderRadius: 10,
                  fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  transition: 'background 0.2s',
                }}>
                  {needsSaved ? 'Saved ✓' : 'Save Changes'}
                </button>
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              {[
                { n: total,     label: 'Total requests' },
                { n: awaiting,  label: 'Awaiting action' },
                { n: completed, label: 'Completed' },
              ].map(s => (
                <div key={s.label} style={{
                  flex: 1, background: 'white', borderRadius: 14, padding: '14px 10px',
                  textAlign: 'center', border: '1.5px solid #E7E0D1',
                }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#1f2a24' }}>{s.n}</div>
                  <div style={{ fontSize: 11, color: '#8b978c', lineHeight: 1.3 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'incoming' && (
          <div style={{ padding: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#8b978c', marginBottom: 10 }}>
              Clothes coming your way
            </div>

            {todayRequests.length > 0 && (
              <>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8b978c', marginBottom: 8 }}>TODAY</div>
                {todayRequests.map(r => <RequestCard key={r.id} req={r} onAdvance={advanceStatus} />)}
              </>
            )}

            {dropoffRequests.length > 0 && (
              <>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8b978c', margin: '16px 0 8px' }}>DROP-OFF</div>
                {dropoffRequests.map(r => <RequestCard key={r.id} req={r} onAdvance={advanceStatus} />)}
              </>
            )}
          </div>
        )}

        <div style={{ height: 24 }} />
      </div>
    </div>
  )
}
