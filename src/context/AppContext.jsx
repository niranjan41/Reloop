import { createContext, useContext, useState, useEffect } from 'react'

const Ctx = createContext(null)

// Reverse-geocode lat/lng → city name using Nominatim (no API key)
async function detectCity(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'en' } }
    )
    const data = await res.json()
    const addr = data.address || {}
    const raw = addr.city || addr.town || addr.suburb || addr.state_district || ''
    // Map to our supported cities
    if (/pune|pimpri|chinchwad/i.test(raw))      return 'Pune'
    if (/bengaluru|bangalore/i.test(raw))         return 'Bengaluru'
    if (/mumbai|bombay|thane|navi mumbai/i.test(raw)) return 'Mumbai'
    return null // unknown city — keep current
  } catch {
    return null
  }
}

export function AppProvider({ children }) {
  const [city, setCity]               = useState('Pune')
  const [userLocation, setUserLocation] = useState(null) // { lat, lng }
  const [locationStatus, setLocationStatus] = useState('idle') // idle | detecting | granted | denied
  const [analysis, setAnalysis]       = useState(null)
  const [pendingImage, setPendingImage] = useState(null)
  const [disposals, setDisposals]     = useState([])

  useEffect(() => {
    if (!navigator.geolocation) { setLocationStatus('denied'); return }
    setLocationStatus('detecting')
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude: lat, longitude: lng } = pos.coords
        setUserLocation({ lat, lng })
        setLocationStatus('granted')
        const detected = await detectCity(lat, lng)
        if (detected) setCity(detected)
      },
      () => setLocationStatus('denied'),
      { timeout: 8000, maximumAge: 300000 }
    )
  }, [])

  function logDisposal(channel, anal) {
    setDisposals(prev => [
      { id: Date.now().toString(), channel, analysis: anal, completedAt: new Date().toISOString() },
      ...prev,
    ])
  }

  return (
    <Ctx.Provider value={{
      city, setCity,
      userLocation, locationStatus,
      analysis, setAnalysis,
      pendingImage, setPendingImage,
      disposals, logDisposal,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useApp = () => useContext(Ctx)
