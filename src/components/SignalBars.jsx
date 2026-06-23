import styles from './SignalBars.module.css'

export default function SignalBars({ signals }) {
  const entries = Object.entries(signals)

  return (
    <div className={styles.list}>
      {entries.map(([name, value], i) => {
        const pct = Math.round(value)
        const color = pct > 70 ? 'var(--fake)' : pct > 40 ? 'var(--warn)' : 'var(--real)'
        return (
          <div key={name} className={styles.row} style={{ animationDelay: `${i * 60}ms` }}>
            <div className={styles.name}>{name}</div>
            <div className={styles.track}>
              <div
                className={styles.fill}
                style={{ width: `${pct}%`, background: color, transitionDelay: `${i * 60 + 200}ms` }}
              />
            </div>
            <div className={styles.pct} style={{ color }}>{pct}%</div>
          </div>
        )
      })}
    </div>
  )
}
