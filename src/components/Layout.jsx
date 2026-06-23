import { Outlet, NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { healthCheck } from '../utils/api'
import styles from './Layout.module.css'

const navItems = [
  { to: '/', label: 'Analyze', icon: '⊕', exact: true },
  { to: '/dashboard', label: 'Dashboard', icon: '◈' },
  { to: '/history', label: 'History', icon: '◎' },
]

export default function Layout() {
  const [connected, setConnected] = useState(null)

  useEffect(() => {
    healthCheck()
      .then(() => setConnected(true))
      .catch(() => setConnected(false))
  }, [])

  return (
    <div className={styles.root}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />

      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⌬</span>
          <div>
            <div className={styles.logoName}>TruthLens</div>
            <div className={styles.logoSub}>News Detector</div>
          </div>
        </div>

        <nav className={styles.nav}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navActive : ''}`
              }
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.statusBar}>
          <div className={`${styles.statusDot} ${connected === true ? styles.dotGreen : connected === false ? styles.dotRed : styles.dotAmber}`} />
          <span className={styles.statusText}>
            {connected === null ? 'Connecting…' : connected ? 'API connected' : 'API offline'}
          </span>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
