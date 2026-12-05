import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.tsx'
import { isDesignSystemView } from './dev/design-system/devView.ts'

const DesignSystemPage = import.meta.env.DEV
  ? lazy(() => import('./dev/design-system/DesignSystemPage.tsx'))
  : null

const showDesignSystem =
  Boolean(DesignSystemPage) &&
  isDesignSystemView({
    isDev: import.meta.env.DEV,
    appEnv: import.meta.env.VITE_APP_ENV,
    search: window.location.search,
  })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showDesignSystem && DesignSystemPage ? (
      <Suspense fallback={null}>
        <DesignSystemPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
