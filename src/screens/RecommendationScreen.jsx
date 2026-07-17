import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'
import { getRecommendedPaths } from '../data/channels.js'

const PREMIUM_BRANDS = new Set(['Zara', "Levi's", 'Nike', 'Adidas', 'Puma', 'Uniqlo', 'Marks & Spencer'])

const PATH_CONFIG = {
  Donation: { title: 'Donate it',    icon: '🎁', color: '#2563EB', bg: '#dbeafe' },
  Sell:     { title: 'Resell it',    icon: '💰', color: '#D97706', bg: '#fef3c7' },
  Recycling:{ title: 'Recycle it',   icon: '♻️', color: '#16A34A', bg: '#dcfce7' },
  Rent:     { title: 'Rent it out',  icon: '🔄', color: '#7C3AED', bg: '#f3e8ff' },
}

function reasonText(top, analysis) {
  const { type, brand, condition, material } = analysis
  const isPremium = PREMIUM_BRANDS.has(brand)
  const item = `${brand !== 'Unknown' ? brand + ' ' : ''}${type?.toLowerCase() || 'garment'}`
  if (top === 'Sell') {
    return isPremium
      ? `This ${item} is in <b>${condition}</b> condition — branded pieces like this hold resale value well. Selling keeps it in use longest and puts money back in your pocket.`
      : `This ${item} is in <b>${condition}</b> condition — it's in good shape to find a buyer on resale platforms.`
  }
  if (top === 'Recycling') {
    return `This ${material?.toLowerCase() || 'garment'} ${type?.toLowerCase() || 'item'} is <b>${condition?.toLowerCase()}</b>, so donation or resale isn't a good fit. Routing it to a verified recycler keeps it completely out of landfill.`
  }
  if (top === 'Rent') {
    return `This ${item} is in excellent shape — exactly what rental platforms want. You can earn from it multiple times without giving it up.`
  }
  return `This ${item} is in <b>${condition?.toLowerCase()}</b> condition — someone nearby can put it to use right away. Donating is the fastest way to keep it in circulation.`
}

export default function RecommendationScreen() {
  const { analysis, city } = useApp()
  const { push, pop } = useRouter()

  if (!analysis) { pop(); return null }

  const paths = getRecommendedPaths(analysis)
  const top = paths[0]

  return (
    <div className="screen">
      <div className="screen-header">
        <button className="back-btn" onClick={pop}>‹</button>
        <div>
          <div className="hdr-title">Best option</div>
          <div className="hdr-sub">{analysis.type} · {analysis.brand} · {city}</div>
        </div>
      </div>

      <div className="scroll">
        {top && (
          <div
            className="reco-reason"
            dangerouslySetInnerHTML={{ __html: reasonText(top.path, analysis) }}
          />
        )}

        <div className="reco-cards">
          {paths.map((p, i) => {
            const cfg = PATH_CONFIG[p.path] || { title: p.path, icon: '•', color: p.color, bg: p.bg }
            return (
              <div key={p.path} className={`reco-card${i === 0 ? ' best' : ''}`}>
                {i === 0 && <div className="reco-best-badge">BEST MATCH</div>}
                <div className="reco-card-top">
                  <div className="reco-icon" style={{ background: cfg.bg, fontSize: '28px' }}>
                    {cfg.icon}
                  </div>
                  <div>
                    <div className="reco-card-title">{cfg.title}</div>
                    <div className="reco-card-conf" style={{ color: cfg.color }}>
                      {p.confidence === 'High' ? '● Strong match' : '● Possible option'}
                    </div>
                  </div>
                </div>
                <div className="reco-card-why" style={{ color: cfg.color }}>{p.reason}</div>
                <button
                  className={`btn ${i === 0 ? 'btn-green' : 'btn-ghost'}`}
                  onClick={() => push('Options', { defaultPath: p.path })}
                >
                  View options →
                </button>
              </div>
            )
          })}
        </div>

        <div className="reco-footer-note">
          {analysis.isSimulated ? 'Demo result' : '✦ Claude AI via OpenRouter'}
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  )
}
