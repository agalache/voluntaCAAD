import { Outlet } from 'react-router-dom'
import { PublicFooter, PublicHeader, SkipLink } from '../components/layout'
import styles from './PublicLayout.module.css'

export function PublicLayout() {
  return (
    <div className={styles.shell}>
      <SkipLink targetId="main-content">Saltar al contingut principal</SkipLink>

      <PublicHeader />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  )
}
