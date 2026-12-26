import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PortfolioProvider } from './context/PortfolioContext.jsx'
import './index.css'
import App from './App.jsx'
import {isRecoveryLocation,RECOVERY_PATH} from './lib/passwordRecovery.mjs'

// An unexpected provider redirect stays same-origin and never renders the
// public portfolio or admin dashboard with a recovery session.
if(isRecoveryLocation(window.location)&&window.location.pathname!==RECOVERY_PATH){
  window.location.replace(RECOVERY_PATH+window.location.search+window.location.hash);
}else createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PortfolioProvider>
      <App />
    </PortfolioProvider>
  </StrictMode>,
)
