import { useState, useRef, createContext, useContext } from 'react'
import { AppProvider } from './context/AppContext.jsx'
import HomeScreen from './screens/HomeScreen.jsx'
import UploadScreen from './screens/UploadScreen.jsx'
import AnalysisScreen from './screens/AnalysisScreen.jsx'
import EditResultsScreen from './screens/EditResultsScreen.jsx'
import RecommendationScreen from './screens/RecommendationScreen.jsx'
import OptionsScreen from './screens/OptionsScreen.jsx'
import ChannelDetailScreen from './screens/ChannelDetailScreen.jsx'
import ConfirmationScreen from './screens/ConfirmationScreen.jsx'
import ImpactScreen from './screens/ImpactScreen.jsx'
import ProfileScreen from './screens/ProfileScreen.jsx'
import PartnerLoginScreen from './screens/PartnerLoginScreen.jsx'
import PartnerDashboardScreen from './screens/PartnerDashboardScreen.jsx'

const RouterCtx = createContext(null)
export const useRouter = () => useContext(RouterCtx)

export default function App() {
  // Check URL path for direct navigation
  const initialScreen = window.location.pathname === '/partner' ? 'PartnerDashboard' : 'Home'
  const [stack, setStack] = useState([{ name: initialScreen }])
  const [dir, setDir] = useState('forward') // 'forward' | 'back'
  const prevName = useRef(initialScreen)

  function push(name, params = {}) {
    setDir('forward')
    setStack(s => [...s, { name, params }])
    prevName.current = name
  }
  function pop() {
    setDir('back')
    setStack(s => s.length > 1 ? s.slice(0, -1) : s)
  }
  function reset(name, params = {}) {
    setDir('forward')
    setStack([{ name, params }])
    prevName.current = name
  }

  const current = stack[stack.length - 1]

  function renderScreen() {
    switch (current.name) {
      case 'Home':           return <HomeScreen />
      case 'Upload':         return <UploadScreen />
      case 'Analysis':       return <AnalysisScreen />
      case 'EditResults':    return <EditResultsScreen />
      case 'Recommendation': return <RecommendationScreen />
      case 'Options':        return <OptionsScreen />
      case 'ChannelDetail':  return <ChannelDetailScreen channel={current.params?.channel} />
      case 'Confirmation':   return <ConfirmationScreen channel={current.params?.channel} />
      case 'Impact':            return <ImpactScreen />
      case 'Profile':           return <ProfileScreen />
      case 'PartnerLogin':      return <PartnerLoginScreen />
      case 'PartnerDashboard':  return <PartnerDashboardScreen />
      default:                  return <HomeScreen />
    }
  }

  const TAB_SCREENS = ['Home', 'Impact', 'Profile']
  const showTabs = TAB_SCREENS.includes(current.name)
  const activeTab = TAB_SCREENS.includes(current.name) ? current.name : null

  return (
    <RouterCtx.Provider value={{ push, pop, reset, current }}>
      <AppProvider>
        <div className="app-root">
          <div key={current.name} className={`screen-slide ${dir}`}>
            {renderScreen()}
          </div>
          {showTabs && (
            <nav className="tab-bar">
              <button className={`tab-btn ${activeTab === 'Home' ? 'active' : ''}`} onClick={() => reset('Home')}>
                <span className="tab-icon">🏠</span>
                <span className="tab-label">Home</span>
              </button>
              <button className={`tab-btn ${activeTab === null ? 'active' : ''}`} onClick={() => push('Upload')}>
                <span className="tab-icon">📸</span>
                <span className="tab-label">Scan</span>
              </button>
              <button className={`tab-btn ${activeTab === 'Impact' ? 'active' : ''}`} onClick={() => reset('Impact')}>
                <span className="tab-icon">🌿</span>
                <span className="tab-label">Impact</span>
              </button>
              <button className={`tab-btn ${activeTab === 'Profile' ? 'active' : ''}`} onClick={() => reset('Profile')}>
                <span className="tab-icon">👤</span>
                <span className="tab-label">Profile</span>
              </button>
            </nav>
          )}
        </div>
      </AppProvider>
    </RouterCtx.Provider>
  )
}
