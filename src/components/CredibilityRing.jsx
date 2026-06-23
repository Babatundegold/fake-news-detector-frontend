import styles from './CredibilityRing.module.css'

export default function CredibilityRing({ score, isFake }) {
  const radius = 32
  const stroke = 5
  const normalizedRadius = radius - stroke
  const circumference = normalizedRadius * 2 * Math.PI
  const pct = Math.max(0, Math.min(100, score))
  const strokeDashoffset = circumference - (pct / 100) * circumference
  const color = isFake ? 'var(--fake)' : pct > 60 ? 'var(--real)' : 'var(--warn)'

  return (
    <div className={styles.ring}>
      <svg height={radius * 2} width={radius * 2}>
        <circle
          stroke="var(--bg4)"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div className={styles.label}>
        <div className={styles.value} style={{ color }}>{Math.round(pct)}</div>
        <div className={styles.sub}>cred.</div>
      </div>
    </div>
  )
}
