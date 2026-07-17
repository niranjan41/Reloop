import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'

const CO2={Donation:2.7,Recycling:3.6,Sell:2.2,Rent:1.5}
const H2O={Donation:2700,Recycling:1800,Sell:2000,Rent:1500}

export default function ProfileScreen() {
  const {city,setCity,disposals} = useApp()
  const {push} = useRouter()
  const total=disposals.length
  const co2=disposals.reduce((s,d)=>s+(CO2[d.channel?.category]||2.7),0)
  const water=disposals.reduce((s,d)=>s+(H2O[d.channel?.category]||2700),0)

  return (
    <div className="screen">
      <div className="profile-hero">
        <div className="profile-av">🌿</div>
        <div className="profile-name">My Profile</div>
        <div className="profile-sub">{total===0?'No disposals yet':`${total} garment${total!==1?'s':''} reloooped`}</div>
      </div>

      <div className="profile-scroll">
        <div className="p-sect">
          <div className="p-lbl">Your city</div>
          <div className="city-row">
            {['Bengaluru','Mumbai'].map(c=>(
              <button key={c} className={`city-btn ${city===c?'on':''}`} onClick={()=>setCity(c)}>{c}</button>
            ))}
          </div>
          <div className="city-note">Phase 2: Delhi · Pune · Hyderabad</div>
        </div>

        <div className="p-sect">
          <div className="p-lbl">My stats</div>
          <div className="stats-list">
            <div className="stat-row"><div className="stat-l2">Garments reloooped</div><div className="stat-v2">{total}</div></div>
            <div className="stat-row"><div className="stat-l2">CO₂ avoided</div><div className="stat-v2">{co2.toFixed(1)} kg</div></div>
            <div className="stat-row"><div className="stat-l2">Water saved</div><div className="stat-v2">{water>=1000?`${(water/1000).toFixed(1)}K L`:`${water} L`}</div></div>
            <div className="stat-row" style={{borderBottom:'none'}}><div className="stat-l2">Items from landfill</div><div className="stat-v2">{total}</div></div>
          </div>
        </div>

        {total===0&&<div style={{padding:'0 20px'}}><button className="btn btn-green" onClick={()=>push('Upload')}>Scan your first garment →</button></div>}

        <div className="p-sect">
          <div className="p-lbl">About</div>
          <div className="about-card">
            Reloop is a prototype built at <strong>CIID Pop Up — Everything is Data</strong> (2025). AI-powered garment analysis connected to India's verified disposal ecosystem.
            <br/><br/>
            <strong>Phase 1:</strong> Bengaluru + Mumbai · 11 verified channels — donation, recycling, resale, rental.
          </div>
        </div>

        <div className="p-sect">
          <div className="p-lbl">Are you a partner organisation?</div>
          <button
            className="btn"
            style={{ background: '#3a6351', color: 'white', marginTop: 4 }}
            onClick={() => push('PartnerLogin')}
          >
            ♻️ Open Partner Portal →
          </button>
        </div>

        <div className="problem-card">
          <div className="problem-title">The problem we're solving</div>
          <div className="problem-body">India's fast fashion growth has outpaced its disposal infrastructure. Most people who want to do the right thing don't know where to go — or don't trust the channels that exist. Reloop maps the ecosystem, verifies what's real, and makes the right choice the easy choice.</div>
        </div>
        <div style={{height:24}}/>
      </div>
    </div>
  )
}
