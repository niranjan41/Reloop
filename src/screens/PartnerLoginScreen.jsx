import { useState } from 'react'
import { useRouter } from '../App.jsx'

const ORGS = [
  { id: 'goonj',       name: 'Goonj',                    type: 'NGO',            icon: '🤝', city: 'Pune',      address: 'Hadapsar, Pune · 9 AM – 6 PM' },
  { id: 'manavlok',    name: 'Manavlok',                  type: 'NGO',            icon: '🤝', city: 'Pune',      address: 'Parvati, Pune · 10 AM – 5 PM' },
  { id: 'sos',         name: "SOS Children's Village",    type: 'Orphanage',      icon: '🏠', city: 'Pune',      address: 'Viman Nagar, Pune · 9 AM – 5 PM' },
  { id: 'bal-asha',    name: 'Bal Asha Trust',            type: 'Orphanage',      icon: '🏠', city: 'Pune',      address: 'Yerawada, Pune · 10 AM – 4 PM' },
  { id: 'sneha',       name: 'Sneha Care Home',           type: 'Orphanage',      icon: '🏠', city: 'Pune',      address: 'Bibwewadi, Pune · 10 AM – 5 PM' },
  { id: 'ciid-drive',  name: 'CIID Pop-Up Clothes Drive', type: 'Donation Drive', icon: '📦', city: 'Pune',      address: 'Koregaon Park, Pune · Event-based' },
  { id: 'swap',        name: "Swap Don't Shop",           type: 'Donation Drive', icon: '📦', city: 'Pune',      address: 'Aundh, Pune · Monthly event' },
  { id: 'recircle',    name: 'ReCircle',                  type: 'Recycler',       icon: '♻️', city: 'Pune',      address: 'Pimpri-Chinchwad · 9 AM – 6 PM' },
  { id: 'clothes-box', name: 'Clothes Box Foundation',    type: 'Recycler',       icon: '♻️', city: 'Pune',      address: 'Wakad, Pune · 10 AM – 6 PM' },
  { id: 'second',      name: 'The Second Chance Store',   type: 'Resale Partner', icon: '💰', city: 'Pune',      address: 'Koregaon Park, Pune · 11 AM – 8 PM' },
  { id: 'refash',      name: 'Refash Pune',               type: 'Resale Partner', icon: '💰', city: 'Pune',      address: 'Baner, Pune · 11 AM – 7 PM' },
  { id: 'hm-phoenix',  name: 'H&M Phoenix Marketcity',   type: 'Brand',          icon: '🏬', city: 'Pune',      address: 'Viman Nagar, Pune · 10 AM – 10 PM' },
  { id: 'hm-amanora',  name: 'H&M Amanora Mall',         type: 'Brand',          icon: '🏬', city: 'Pune',      address: 'Hadapsar, Pune · 10 AM – 10 PM' },
]

const FILTERS = ['All', 'NGO', 'Orphanage', 'Donation Drive', 'Resale Partner', 'Brand', 'Recycler']

export default function PartnerLoginScreen() {
  const { push, pop } = useRouter()
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')

  const visible = ORGS.filter(o => {
    const matchFilter = filter === 'All' || o.type === filter
    const matchSearch = !search || o.name.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  return (
    <div className="screen" style={{ background: '#EEF4EE' }}>
      <div style={{
        background: 'white',
        padding: '16px 20px 12px',
        borderBottom: '1px solid #E7E0D1',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <button onClick={pop} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#3a6351', padding: 0, lineHeight: 1 }}>‹</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, background: '#3a6351', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>♻️</div>
          <span style={{ fontWeight: 800, fontSize: 17, color: '#1f2a24' }}>Reloop <span style={{ color: '#3a6351', fontWeight: 600 }}>Partner</span></span>
        </div>
      </div>

      <div className="scroll" style={{ padding: '0 16px' }}>
        <div style={{ paddingTop: 24, paddingBottom: 8, textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#1f2a24', marginBottom: 6 }}>Log in to your organisation</div>
          <div style={{ fontSize: 13, color: '#5c6b60', lineHeight: 1.5 }}>Pick who you are to manage your listing and see the clothes coming your way.</div>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', margin: '16px 0 12px' }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search organisation…"
            style={{
              width: '100%', padding: '11px 16px 11px 38px',
              border: '1.5px solid #E7E0D1', borderRadius: 12,
              fontSize: 14, background: 'white', outline: 'none',
              color: '#1f2a24',
            }}
          />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, opacity: 0.5 }}>🔍</span>
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', gap: 7, overflowX: 'auto', paddingBottom: 12, scrollbarWidth: 'none' }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              flexShrink: 0, padding: '6px 14px', borderRadius: 100,
              border: filter === f ? 'none' : '1.5px solid #D8D2C8',
              background: filter === f ? '#3a6351' : 'white',
              color: filter === f ? 'white' : '#4a5e52',
              fontWeight: filter === f ? 700 : 500, fontSize: 12,
              cursor: 'pointer', whiteSpace: 'nowrap',
            }}>{f}</button>
          ))}
        </div>

        {/* Org list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 8 }}>
          {visible.map(org => (
            <button key={org.id} onClick={() => push('PartnerDashboard', { org })} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              background: 'white', border: '1.5px solid #E7E0D1',
              borderRadius: 14, padding: '14px 16px',
              cursor: 'pointer', textAlign: 'left', width: '100%',
              transition: 'border-color 0.15s',
            }}>
              <div style={{ width: 40, height: 40, background: '#EEF4EE', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{org.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#1f2a24', marginBottom: 2 }}>{org.name}</div>
                <div style={{ fontSize: 12, color: '#8b978c' }}>{org.type}</div>
              </div>
              <span style={{ fontSize: 18, color: '#C0C8C0' }}>›</span>
            </button>
          ))}
        </div>

        {/* Register CTA */}
        <button style={{
          width: '100%', padding: '14px', borderRadius: 14,
          border: '1.5px dashed #C0C8C0', background: 'transparent',
          color: '#4a5e52', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', marginBottom: 32,
        }}>
          + Register a new organisation
        </button>
      </div>
    </div>
  )
}
