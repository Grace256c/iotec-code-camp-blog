import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ConvexProvider } from "convex/react";

import { createBackendClient } from './lib/convexClient'
import { BackendConfigurationContext } from './lib/backendConfiguration'

const backend = createBackendClient(import.meta.env.VITE_CONVEX_URL)

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BackendConfigurationContext.Provider value={backend.configuration}>
            {backend.client ? <ConvexProvider client={backend.client}><App /></ConvexProvider> : <App />}
        </BackendConfigurationContext.Provider>
    </StrictMode>,
)
