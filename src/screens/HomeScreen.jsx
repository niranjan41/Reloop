import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'
import { CITIES } from '../data/channels.js'

const STEPS = [
  {
    n: 1, head: 'Snap', body: 'Take a photo of the garment',
    icon: '📸', bg: '#EEF6F1', accent: '#3a6351',
    visual: (
      <div style={{position:'relative',width:72,height:72,borderRadius:16,background:'#c8e6d4',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36}}>
        📸
        <div style={{position:'absolute',bottom:-4,right:-4,width:22,height:22,borderRadius:'50%',background:'#3a6351',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
      </div>
    ),
  },
  {
    n: 2, head: 'Confirm', body: 'We detect details, you edit if needed',
    icon: '🔍', bg: '#FBF3E8', accent: '#d4873a',
    visual: (
      <div style={{width:72,height:72,borderRadius:16,background:'#f2ddbf',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36}}>
        🔍
      </div>
    ),
  },
  {
    n: 3, head: 'Act', body: 'Donate, resell, or recycle nearby',
    icon: '🤝', bg: '#EEF6F1', accent: '#3a6351',
    visual: (
      <div style={{width:72,height:72,borderRadius:16,background:'#c8e6d4',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36}}>
        🗺
      </div>
    ),
  },
  {
    n: 4, head: 'Verify', body: 'Get proof it never hit a landfill',
    icon: '📜', bg: '#F5F1EB', accent: '#2b4530',
    visual: (
      <div style={{width:72,height:72,borderRadius:16,background:'#dce8dc',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36}}>
        📜
      </div>
    ),
  },
]

function StepCard() {
  const [active, setActive] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const [dir, setDir] = useState(1)

  useEffect(() => {
    const t = setInterval(() => {
      setDir(1)
      setActive(a => (a + 1) % STEPS.length)
      setAnimKey(k => k + 1)
    }, 2800)
    return () => clearInterval(t)
  }, [])

  function goTo(i) {
    setDir(i > active ? 1 : -1)
    setActive(i)
    setAnimKey(k => k + 1)
  }

  const step = STEPS[active]

  return (
    <div style={{
      background: step.bg,
      borderRadius: 20,
      padding: '20px 18px 16px',
      transition: 'background 0.4s ease',
      border: '1px solid rgba(0,0,0,0.06)',
      boxShadow: '0 2px 12px rgba(31,46,34,0.07)',
      overflow: 'hidden',
    }}>
      <div key={animKey} style={{
        display: 'flex', alignItems: 'center', gap: 16,
        animation: 'stepSlideIn 0.35s cubic-bezier(0.4,0,0.2,1) both',
      }}>
        {step.visual}
        <div style={{flex: 1}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
            <div style={{
              width:22, height:22, borderRadius:'50%',
              background: step.accent, color:'white',
              fontSize:11, fontWeight:800,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>{step.n}</div>
            <div style={{fontSize:16, fontWeight:800, color:'#1f2a24'}}>{step.head}</div>
          </div>
          <div style={{fontSize:13, color:'#5c6b60', lineHeight:1.4}}>{step.body}</div>
        </div>
      </div>

      {/* Step dots */}
      <div style={{display:'flex',gap:6,justifyContent:'center',marginTop:14}}>
        {STEPS.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            style={{
              width: i === active ? 20 : 6, height:6,
              borderRadius:3, border:'none', cursor:'pointer', padding:0,
              background: i === active ? step.accent : 'rgba(0,0,0,0.15)',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>
    </div>
  )
}

export default function HomeScreen() {
  const { city, setCity, disposals, locationStatus } = useApp()
  const { push } = useRouter()

  return (
    <div className="screen">
      <div style={{
        padding:'18px 20px 16px',
        paddingTop:'calc(18px + env(safe-area-inset-top, 0px))',
        display:'flex', justifyContent:'space-between', alignItems:'center'
      }}>
        <div className="wordmark">reloop<span>.</span></div>
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          <select className="city-dropdown" value={city} onChange={e => setCity(e.target.value)} style={{
            padding:'8px 12px 8px 32px', borderRadius:100,
            background:'white', border:'1px solid var(--border)',
            fontSize:12, fontWeight:700, color:'var(--ink)',
            backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'%233a6351\'%3E%3Cpath d=\'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z\'/%3E%3C/svg%3E")',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: '10px center',
            backgroundSize: '14px'
          }}>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="home-scroll">
        {/* ── HERO ── */}
        <div style={{
          background: 'linear-gradient(160deg, #2b4530 0%, #3a6351 100%)',
          margin: '0 0 20px 0', padding: '32px 20px 32px',
          position: 'relative', overflow: 'hidden', borderRadius:'0 0 24px 24px'
        }}>
          {/* Decorative circles */}
          <div style={{position:'absolute',top:-40,right:-40,width:180,height:180,borderRadius:'50%',background:'rgba(255,255,255,0.04)'}}/>
          <div style={{position:'absolute',bottom:-20,right:40,width:100,height:100,borderRadius:'50%',background:'rgba(255,255,255,0.04)'}}/>

          <div style={{
            display:'inline-flex', alignItems:'center', gap:6,
            background:'rgba(255,255,255,0.12)', borderRadius:100,
            padding:'4px 12px', marginBottom:16,
          }}>
            <span style={{fontSize:12}}>🌍</span>
            <span style={{fontSize:11,color:'rgba(255,255,255,0.85)',fontWeight:600,letterSpacing:'0.04em'}}>Circular Fashion</span>
          </div>

          <h2 style={{
            fontSize:28, fontWeight:800, color:'#ffffff',
            lineHeight:1.2, marginBottom:10, letterSpacing:'-0.5px',
          }}>
            Give your clothes<br/>a second life.
          </h2>
          <p style={{
            fontSize:13.5, lineHeight:1.55, color:'rgba(255,255,255,0.7)',
            marginBottom:22, maxWidth:300,
          }}>
            Snap a photo. We'll find the best way to donate, resell, or recycle — and prove it actually happened.
          </p>
          <button
            className="btn"
            style={{
              background:'#ffffff', color:'#2b4530',
              fontWeight:800, fontSize:14, padding:'13px 24px',
              borderRadius:14, border:'none', cursor:'pointer',
              display:'flex', alignItems:'center', gap:8,
              boxShadow:'0 4px 16px rgba(0,0,0,0.25)',
            }}
            onClick={() => push('Upload')}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4 8V6a2 2 0 0 1 2-2h2M20 8V6a2 2 0 0 0-2-2h-2M4 16v2a2 2 0 0 0 2 2h2M20 16v2a2 2 0 0 1-2 2h-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2"/></svg>
            Scan a garment
          </button>
        </div>

        {/* ── STATS ── */}
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:8, margin:'18px 20px 0'
        }}>
          <div style={{
            background:'white', borderRadius:16, padding:'12px 10px',
            boxShadow:'0 2px 8px rgba(31,46,34,.08)', display:'flex', flexDirection:'column', gap:2, alignItems:'center'
          }}>
            <strong style={{fontSize:20,color:'#3a6351',fontWeight:800}}>♻️</strong>
            <strong style={{fontSize:19,color:'#2b4530',fontWeight:800,letterSpacing:'-.3px'}}>{disposals.length || 0}</strong>
            <span style={{fontSize:11,color:'#8b978c',lineHeight:1.35,textAlign:'center'}}>relooped</span>
          </div>
          <div style={{
            background:'white', borderRadius:16, padding:'12px 10px',
            boxShadow:'0 2px 8px rgba(31,46,34,.08)', display:'flex', flexDirection:'column', gap:2, alignItems:'center'
          }}>
            <strong style={{fontSize:20,color:'#3a6351',fontWeight:800}}>🌍</strong>
            <strong style={{fontSize:19,color:'#2b4530',fontWeight:800,letterSpacing:'-.3px'}}>2.7kg</strong>
            <span style={{fontSize:11,color:'#8b978c',lineHeight:1.35,textAlign:'center'}}>CO₂ saved</span>
          </div>
          <div style={{
            background:'white', borderRadius:16, padding:'12px 10px',
            boxShadow:'0 2px 8px rgba(31,46,34,.08)', display:'flex', flexDirection:'column', gap:2, alignItems:'center'
          }}>
            <strong style={{fontSize:20,color:'#3a6351',fontWeight:800}}>💧</strong>
            <strong style={{fontSize:19,color:'#2b4530',fontWeight:800,letterSpacing:'-.3px'}}>2.7K</strong>
            <span style={{fontSize:11,color:'#8b978c',lineHeight:1.35,textAlign:'center'}}>L water</span>
          </div>
          <div style={{
            background:'white', borderRadius:16, padding:'12px 10px',
            boxShadow:'0 2px 8px rgba(31,46,34,.08)', display:'flex', flexDirection:'column', gap:2, alignItems:'center'
          }}>
            <strong style={{fontSize:20,color:'#3a6351',fontWeight:800}}>🤝</strong>
            <strong style={{fontSize:19,color:'#2b4530',fontWeight:800,letterSpacing:'-.3px'}}>35+</strong>
            <span style={{fontSize:11,color:'#8b978c',lineHeight:1.35,textAlign:'center'}}>partners</span>
          </div>
        </div>

        {/* ── HOW IT WORKS — animated card ── */}
        <div style={{padding:'22px 20px 0'}}>
          <div style={{fontSize:12,fontWeight:800,textTransform:'uppercase',letterSpacing:'0.6px',color:'#8b978c',marginBottom:12}}>
            How it works
          </div>
          <StepCard />
        </div>

        {/* ── FACT CARD ── */}
        <div className="fact-card" style={{marginTop:20}}>
          <div className="fact-text">"The average Indian household discards 12–15 kg of clothing per year. Less than 1% is recycled or reused — the rest ends up in mixed landfill."</div>
          <div className="fact-src">FICCI Textile Report, 2022 · Goonj Internal Data</div>
        </div>

        <div style={{height:24}}/>
      </div>

      <style>{`
        @keyframes stepSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
