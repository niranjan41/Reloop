import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'

const STAGE_LABELS = ['Confirmed', 'Dropped off', 'Sorted', 'Delivered']

function genCertId() {
  return 'REQ-' + Math.random().toString(36).slice(2, 7).toUpperCase()
}

export default function ConfirmationScreen({ channel }) {
  const { analysis, disposals } = useApp()
  const { reset, push } = useRouter()
  if (!channel) { reset('Home'); return null }

  const certId = genCertId()
  const isSell = channel.category === 'Sell'
  const city = channel.city === 'Pan-India' ? 'Bengaluru' : channel.city

  return (
    <div className="screen">
      <div className="screen-header">
        <div style={{width:36}}/>
        <div className="hdr-title" style={{textAlign:'center'}}>All Set</div>
        <div style={{width:36}}/>
      </div>

      <div className="scroll">
        <div className="confirm-body">
          <div className="confirm-burst">🌿</div>
          <h2 className="confirm-title">
            {isSell ? 'Your listing is live.' : 'You just kept this out of a landfill.'}
          </h2>
          <p className="confirm-sub">
            {isSell
              ? "We'll notify you when it sells."
              : `Drop it off at ${channel.name} whenever suits you.`}
          </p>

          {/* Certificate card */}
          <div className="cert-card">
            <div className="cert-card-top">
              <span className="cert-label-sm">PROOF OF IMPACT</span>
              <span className="cert-id">{certId}</span>
            </div>

            {analysis && (
              <div className="cert-img-wrap">
                {analysis.imageUrl && !analysis.imageUrl.startsWith('demo:')
                  ? <img src={analysis.imageUrl} alt="" className="cert-full-img"/>
                  : <div className="cert-img-placeholder">{analysis.type || '👕'}</div>
                }
              </div>
            )}

            <div className="cert-details">
              {analysis && <div className="cert-detail-row"><span>Item</span><span>{analysis.brand} {analysis.type}</span></div>}
              {analysis && <div className="cert-detail-row"><span>Condition</span><span>{analysis.condition}</span></div>}
              <div className="cert-detail-row"><span>Routed to</span><span>{channel.name}</span></div>
              <div className="cert-detail-row"><span>Status</span><span>Confirmed</span></div>
            </div>

            {/* Track pipeline */}
            <div className="cert-track">
              {STAGE_LABELS.map((label, i) => (
                <div key={label} className={`cert-step ${i === 0 ? 'done' : ''}`}>
                  <div className="cert-step-dot"/>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <button className="cert-refresh-btn">Refresh status</button>
          </div>

          {/* Social proof */}
          <div className="cert-social-proof">
            Join 12,847 people in {city} who diverted clothing from landfill this month.
          </div>

          <div className="confirm-actions">
            <button className="btn btn-green" onClick={() => push('Impact')}>Share Proof of Impact</button>
            <button className="btn btn-outline-ink" onClick={() => reset('Home')}>Done</button>
          </div>
        </div>
      </div>
    </div>
  )
}
