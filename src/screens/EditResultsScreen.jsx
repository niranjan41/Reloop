import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'
import { conditionColor } from '../data/analysis.js'

const CATEGORIES = ['T-Shirt','Shirt','Jeans','Dress','Jacket','Kurta','Sweater','Shorts','Saree','Lehenga','Blazer','Trousers']
const BRANDS     = ['Zara','H&M',"Levi's",'Uniqlo','FabIndia','Nike','Adidas','Puma','Unknown']
const MATERIALS  = ['Cotton','Denim','Polyester','Silk','Linen','Wool','Cotton-Poly Blend','Silk Blend','Polyester Blend']
const SIZES      = ['XS','S','M','L','XL','XXL','Free Size','28','30','32','34','36','Unknown']
const CONDITIONS = ['Excellent','Good','Fair','Damaged']

const FIELD_META = {
  type:      { label: 'Type',      options: CATEGORIES },
  brand:     { label: 'Brand',     options: BRANDS     },
  color:     { label: 'Color',     options: null        },
  material:  { label: 'Material',  options: MATERIALS   },
  size:      { label: 'Size',      options: SIZES       },
  condition: { label: 'Condition', options: CONDITIONS   },
}

function ConfBadge({ conf }) {
  const pct = Math.round((conf ?? 0) * 100)
  const high = pct >= 75
  return (
    <span className="er-conf" style={{ background: high ? 'var(--green-lt)' : '#FEF3C7', color: high ? 'var(--green-dk)' : '#92400E' }}>
      {high ? `AI ✓` : `Check — ${pct}%`}
    </span>
  )
}

function Sheet({ field, value, options, onClose, onSelect }) {
  const [custom, setCustom] = useState(value)
  const isCondition = field === 'condition'
  return (
    <div className="sheet-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet-panel">
        <div className="sheet-handle" />
        <div className="sheet-title">Edit {FIELD_META[field]?.label}</div>
        {options ? (
          <div className="sheet-options">
            {options.map(opt => (
              <button
                key={opt}
                className={`sheet-opt ${opt === value ? 'selected' : ''}`}
                style={isCondition ? { borderLeftColor: conditionColor(opt), borderLeftWidth: 3, borderLeftStyle: 'solid' } : {}}
                onClick={() => onSelect(opt)}
              >
                {opt}
                {opt === value && <span className="sheet-tick">✓</span>}
              </button>
            ))}
          </div>
        ) : (
          <div style={{ padding: '0 20px 20px' }}>
            <input
              className="sheet-input"
              value={custom}
              onChange={e => setCustom(e.target.value)}
              autoFocus
            />
            <button className="btn btn-green" style={{ marginTop: 12 }} onClick={() => onSelect(custom)}>
              Save
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function EditResultsScreen() {
  const { analysis, setAnalysis } = useApp()
  const { push, pop } = useRouter()
  const [sheet, setSheet] = useState(null) // { field }

  if (!analysis) { pop(); return null }

  function updateField(field, value) {
    setAnalysis(a => ({
      ...a,
      [field]: value,
      confidence: { ...a.confidence, [field]: 1.0 },
    }))
    setSheet(null)
  }

  const fields = ['type', 'brand', 'color', 'material', 'size', 'condition']

  return (
    <div className="screen">
      <div className="screen-header">
        <button className="back-btn" onClick={pop}>‹</button>
        <div>
          <div className="hdr-title">Confirm details</div>
          <div className="hdr-sub">Tap any field to correct it</div>
        </div>
      </div>

      <div className="er-photo-row">
        <div className="er-photo-thumb">
          {analysis.imageUrl && !analysis.imageUrl.startsWith('demo:')
            ? <img src={analysis.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ fontSize: 28 }}>👕</span>
          }
        </div>
        <div>
          <div className="er-photo-title">Here's what we found</div>
          <div className="er-photo-sub">Tap any field to correct it — the AI may be wrong</div>
        </div>
      </div>

      <div className="scroll">
        <div className="er-list">
          {fields.map(key => {
            const meta = FIELD_META[key]
            const val = analysis[key]
            const conf = analysis.confidence?.[key] ?? 0.9
            return (
              <button key={key} className="er-row" onClick={() => setSheet(key)}>
                <div className="er-main">
                  <div className="er-label">{meta.label}</div>
                  <div className="er-value" style={key === 'condition' ? { color: conditionColor(val) } : {}}>
                    {val || '—'}
                  </div>
                </div>
                <div className="er-right">
                  <ConfBadge conf={conf} />
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ color: 'var(--muted)', flexShrink: 0 }}>
                    <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </button>
            )
          })}
        </div>

        {analysis.isSimulated && (
          <div className="er-demo-note">Demo data — not a real garment scan</div>
        )}
        <div style={{ height: 20 }} />
      </div>

      <div className="screen-footer">
        <button className="btn btn-green" onClick={() => push('Recommendation')}>
          Get my recommendation →
        </button>
        <div className="footer-note">We'll rank the best options for this garment</div>
      </div>

      {sheet && (
        <Sheet
          field={sheet}
          value={analysis[sheet]}
          options={FIELD_META[sheet]?.options}
          onClose={() => setSheet(null)}
          onSelect={val => updateField(sheet, val)}
        />
      )}
    </div>
  )
}
