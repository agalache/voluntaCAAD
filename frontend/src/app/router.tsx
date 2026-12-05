import { lazy, Suspense, type ReactElement } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { NavigationManager } from './NavigationManager'
import {
  areDevToolsEnabled,
  isLegacyDesignSystemQuery,
} from '../dev/design-system/devView'
import { PublicLayout } from '../layouts/PublicLayout'
import { AdoptionsPage } from '../pages/public/AdoptionsPage'
import { ContactPage } from '../pages/public/ContactPage'
import { DocumentsPage } from '../pages/public/DocumentsPage'
import { FosterPage } from '../pages/public/FosterPage'
import { HomePage } from '../pages/public/HomePage'
import { LoginPage } from '../pages/public/LoginPage'
import { MembershipPage } from '../pages/public/MembershipPage'
import { NotFoundPage } from '../pages/public/NotFoundPage'
import { VolunteeringPage } from '../pages/public/VolunteeringPage'

const DevDiagnosticsPage = import.meta.env.DEV
  ? lazy(() => import('../dev/diagnostics/DiagnosticsPage'))
  : null

const DevDesignSystemPage = import.meta.env.DEV
  ? lazy(() => import('../dev/design-system/DesignSystemPage'))
  : null

export interface AppRoutesProps {
  devToolsEnabled?: boolean
  diagnosticsElement?: ReactElement
  designSystemElement?: ReactElement
}

function HomeOrLegacyRedirect({ devToolsEnabled }: { devToolsEnabled: boolean }) {
  const location = useLocation()

  if (devToolsEnabled && isLegacyDesignSystemQuery(location.search)) {
    return <Navigate to="/dev/design-system" replace />
  }

  return <HomePage />
}

export function AppRoutes({
  devToolsEnabled = areDevToolsEnabled({
    isDev: import.meta.env.DEV,
    appEnv: import.meta.env.VITE_APP_ENV,
  }),
  diagnosticsElement,
  designSystemElement,
}: AppRoutesProps) {
  const resolvedDiagnostics =
    diagnosticsElement ??
    (DevDiagnosticsPage ? (
      <Suspense fallback={null}>
        <DevDiagnosticsPage />
      </Suspense>
    ) : null)

  const resolvedDesignSystem =
    designSystemElement ??
    (DevDesignSystemPage ? (
      <Suspense fallback={null}>
        <DevDesignSystemPage />
      </Suspense>
    ) : null)

  return (
    <>
      <NavigationManager devToolsEnabled={devToolsEnabled} />
      <Routes>
        {devToolsEnabled && resolvedDiagnostics ? (
          <Route path="/dev/diagnostics" element={resolvedDiagnostics} />
        ) : null}

        {devToolsEnabled && resolvedDesignSystem ? (
          <Route path="/dev/design-system" element={resolvedDesignSystem} />
        ) : null}

        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomeOrLegacyRedirect devToolsEnabled={devToolsEnabled} />} />
          <Route path="voluntariat" element={<VolunteeringPage />} />
          <Route path="acollides" element={<FosterPage />} />
          <Route path="socis" element={<MembershipPage />} />
          <Route path="adopcions" element={<AdoptionsPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="contacte" element={<ContactPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  )
}
