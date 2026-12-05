import { createContext, useContext } from 'react'
import type { BackendConfiguration } from './convexClient'

export const BackendConfigurationContext = createContext<BackendConfiguration>('ready')
export const useBackendConfiguration = () => useContext(BackendConfigurationContext)
