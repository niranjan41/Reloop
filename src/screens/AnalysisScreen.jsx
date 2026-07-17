import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'

const STEPS = [
  { label: 'Detecting fabric type & weave…',   icon: '🧵' },
  { label: 'Reading brand tags & labels…',      icon: '🏷️' },
  { label: 'Assessing wear & condition…',       icon: '🔍' },
  { label: 'Matching to disposal pathways…',   icon: '♻️' },
]

const DEMO_EMOJIS = {
  'demo:tshirt': '👕', 'demo:jeans': '👖', 'demo:kurta': '🥻',
  'demo:dress': '👗', 'demo:jacket': '🧥', 'demo:saree': '🪭',
}

export default function AnalysisScreen() {
  const { analysis, pendingImage } = useApp()
  const { push } = useRouter()
  const [step, setStep] = useState(0)
  const [dots, setDots] = useState('')

  // Animate step progress
  useEffect(() => {
    if (analysis) return
    const t = setInterval(() => setStep(s => Math.min(s + 1, STEPS.length - 1)), 900)
    return () => clearInterval(t)
  }, [analysis])

  // Animated ellipsis
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 400)
    return () => clearInterval(t)
  }, [])

  // Navigate when done
  useEffect(() => {
    if (analysis) setTimeout(() => push('EditResults'), 350)
  }, [analysis])

  const isDemo = pendingImage?.startsWith('demo:')
  const demoEmoji = isDemo ? DEMO_EMOJIS[pendingImage] || '👕' : null

  return (
    <div className="screen">
      {/* Full-bleed image frame */}
      <div className="scan-hero">
        {pendingImage && !isDemo ? (
          <img src={pendingImage} alt="" className="scan-hero-img" />
        ) : (
          <div className="scan-hero-placeholder">
            <span>{demoEmoji || '👕'}</span>
          </div>
        )}

        {/* Animated scan line */}
        <div className="scan-hero-line" />

        {/* Corner brackets */}
        <div className="sh-corner tl" /><div className="sh-corner tr" />
        <div className="sh-corner bl" /><div className="sh-corner br" />

        {/* Frosted glass status card */}
        <div className="scan-glass-card">
          <div className="scan-glass-title">
            <span className="scan-spark">✦</span>
            AI Inspecting Photo{dots}
          </div>
          <div className="scan-glass-sub">{STEPS[step].label}</div>
          {/* mini progress bar */}
          <div className="scan-progress-track">
            <div
              className="scan-progress-fill"
              style={{ width: `${analysis ? 100 : ((step + 1) / STEPS.length) * 85}%` }}
            />
          </div>
        </div>
      </div>

      {/* Checklist below the image */}
      <div className="scan-checklist-wrap">
        <ul className="analysis-checklist">
          {STEPS.map((s, i) => {
            const isDone   = analysis ? true : i < step
            const isActive = !analysis && i === step
            return (
              <li key={s.label} className={`acl-item ${isDone ? 'done' : isActive ? 'active' : ''}`}>
                <div className="acl-dot">
                  {isDone && (
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none">
                      <path d="M5 13l4 4L19 7" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span className="acl-icon">{s.icon}</span>
                <span>{s.label}</span>
              </li>
            )
          })}
        </ul>

        <div className="scan-footer-note">
          Scanning weave density, brand tags &amp; wear markers via Multimodal Vision
        </div>
      </div>
    </div>
  )
}
