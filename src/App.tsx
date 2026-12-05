import { AppErrorBoundary } from '@/components/AppErrorBoundary'
import { Toaster } from '@/components/ui/toaster'
import { RouterProvider } from './navigation/RouterContext'
import { AppRouter } from './navigation/routes'

function App() {
  return (
    <AppErrorBoundary>
    <RouterProvider>
      <AppRouter />
      <Toaster />
    </RouterProvider>
    </AppErrorBoundary>
  )
}

export default App
