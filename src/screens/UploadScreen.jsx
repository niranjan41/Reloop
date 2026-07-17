import { useState, useRef, useEffect, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'
import { analyzeGarment } from '../data/analysis.js'

const DEMOS = [
  {label:'T-Shirt',  brand:'H&M',      emoji:'👕', key:'demo:tshirt'},
  {label:'Jeans',    brand:"Levi's",   emoji:'👖', key:'demo:jeans'},
  {label:'Kurta',    brand:'FabIndia', emoji:'🥻', key:'demo:kurta'},
  {label:'Dress',    brand:'Zara',     emoji:'👗', key:'demo:dress'},
  {label:'Jacket',   brand:'Damaged',  emoji:'🧥', key:'demo:jacket'},
  {label:'Saree',    brand:'Unknown',  emoji:'🪭', key:'demo:saree'},
]

export default function UploadScreen() {
  const { setAnalysis, setPendingImage } = useApp()
  const { push, pop } = useRouter()
  const [preview, setPreview]       = useState(null)
  const [facing, setFacing]         = useState('environment')
  const [camError, setCamError]     = useState(false)
  const [capturing, setCapturing]   = useState(false)

  const videoRef   = useRef()
  const canvasRef  = useRef()
  const streamRef  = useRef()
  const galleryRef = useRef()

  const startCamera = useCallback(async (facingMode) => {
    // stop any existing stream first
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play().catch(() => {})
      }
      setCamError(false)
    } catch {
      setCamError(true)
    }
  }, [])

  // start camera on mount, restart when facing changes
  useEffect(() => {
    if (!preview) startCamera(facing)
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
    }
  }, [facing, preview, startCamera])

  function flipCamera() {
    const next = facing === 'environment' ? 'user' : 'environment'
    setFacing(next)
  }

  function capture() {
    const video  = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    setCapturing(true)
    canvas.width  = video.videoWidth  || 640
    canvas.height = video.videoHeight || 640
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
    // stop camera now that we have the shot
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setCapturing(false)
    setPreview(dataUrl)
  }

  function handleGallery(e) {
    const f = e.target.files?.[0]
    if (f) setPreview(URL.createObjectURL(f))
  }

  function retake() {
    setPreview(null)
    // camera restarts via the useEffect above
  }

  async function analyse(imageUrl) {
    setAnalysis(null)
    setPendingImage(imageUrl)
    push('Analysis')
    const r = await analyzeGarment(imageUrl)
    setAnalysis(r)
  }

  if (preview) {
    return (
      <div className="screen">
        <div className="screen-header">
          <button className="back-btn" onClick={retake}>‹</button>
          <div className="hdr-title" style={{textAlign:'center'}}>Confirm Photo</div>
          <div style={{width:36}}/>
        </div>
        <div className="scroll">
          <div style={{padding:16, display:'flex', flexDirection:'column', gap:14}}>
            <div className="preview-wrap">
              <img src={preview} alt="preview" className="preview-img"/>
            </div>
            <button className="btn btn-green" onClick={() => analyse(preview)}>Analyse this →</button>
            <button className="btn btn-outline-ink" onClick={retake}>Retake</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <button className="back-btn" onClick={pop}>‹</button>
        <div className="hdr-title" style={{textAlign:'center'}}>Scan Garment</div>
        <div style={{width:36}}/>
      </div>

      <div className="scroll">
        {/* Live camera viewfinder */}
        <div className="cam-frame">
          {camError ? (
            <div className="cam-error">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M4 8V6a2 2 0 0 1 2-2h2M20 8V6a2 2 0 0 0-2-2h-2M4 16v2a2 2 0 0 0 2 2h2M20 16v2a2 2 0 0 1-2 2h-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.6"/>
              </svg>
              <p>Camera unavailable</p>
            </div>
          ) : (
            <video
              ref={videoRef}
              className="cam-video"
              autoPlay
              playsInline
              muted
              style={facing === 'user' ? {transform:'scaleX(-1)'} : {}}
            />
          )}

          {/* Corner brackets */}
          <div className="cam-corners">
            <div className="cc tl"/><div className="cc tr"/>
            <div className="cc bl"/><div className="cc br"/>
          </div>

          {/* Flip button — top right */}
          {!camError && (
            <button className="cam-flip-btn" onClick={flipCamera} aria-label="Flip camera">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M20 7l-4-4-4 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 3v9a4 4 0 0 1-4 4H4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <path d="M4 17l4 4 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 21v-9a4 4 0 0 1 4-4h8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          )}

          {/* Shutter button — centered bottom */}
          {!camError && (
            <button
              className={`cam-shutter ${capturing ? 'flash' : ''}`}
              onClick={capture}
              aria-label="Take photo"
            >
              <div className="cam-shutter-inner"/>
            </button>
          )}
        </div>

        {/* hidden canvas for frame capture */}
        <canvas ref={canvasRef} style={{display:'none'}}/>

        {/* Gallery fallback */}
        <div className="capture-btns" style={{paddingTop:8}}>
          <input ref={galleryRef} type="file" accept="image/*" style={{display:'none'}} onChange={handleGallery}/>
          <button className="btn btn-outline-ink" onClick={() => galleryRef.current?.click()}>
            Upload from Gallery
          </button>
        </div>

        <div className="or-row">
          <div className="or-line"/><div className="or-text">or try a demo garment</div><div className="or-line"/>
        </div>

        <div className="demo-list">
          {DEMOS.map(d => (
            <button key={d.key} className="demo-item" onClick={() => analyse(d.key)}>
              <span className="demo-em">{d.emoji}</span>
              <div><div className="demo-name">{d.label}</div><div className="demo-brand">{d.brand}</div></div>
              <span className="demo-go">›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
