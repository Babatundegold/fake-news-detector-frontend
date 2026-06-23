import { useState, useEffect } from 'react'
import { getStats, getHistory } from '../utils/api'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid
} from 'recharts'
import toast from 'react-hot-toast'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getHistory(0, 50)])
      .then(([s, h]) => {
        setStats(s)
        setHistory(h.content || [])
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className={styles.loadingWrap}>
      <div className={styles.spinner} />
      <p>Loading dashboard…</p>
    </div>
  )

  // Pie chart data
  const pieData = [
    { name: 'Real', value: stats?.real || 0, color: 'var(--green)' },
    { name: 'Fake', value: stats?.fake || 0, color: 'var(--red)' },
  ]

  // Timeline — group history by date
  const timelineMap = {}
  history.forEach(item => {
    if (!item.createdAt) return
    const day = new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    if (!timelineMap[day]) timelineMap[day] = { date: day, real: 0, fake: 0 }
    timelineMap[day][item.label === 'FAKE' ? 'fake' : 'real']++
  })
  const timeline = Object.values(timelineMap).slice(-10)

  // Average credibility
  const avgCred = history.length
    ? Math.round(history.reduce((s, i) => s + (i.credibilityScore || 0), 0) / history.length)
    : 0

  // Clickbait count
  const clickbaitCount = history.filter(i => i.isClickbait).length

  const statCards = [
    { label: 'Total analyzed', value: stats?.total ?? 0, icon: '◈', color: 'var(--accent2)' },
    { label: 'Fake news found', value: stats?.fake ?? 0, icon: '⚠', color: 'var(--red)' },
    { label: 'Real news', value: stats?.real ?? 0, icon: '✓', color: 'var(--green)' },
    { label: 'Avg credibility', value: `${avgCred}/100`, icon: '⌁', color: 'var(--amber)' },
    { label: 'Fake percentage', value: `${stats?.fakePercent ?? 0}%`, icon: '◎', color: 'var(--red)' },
    { label: 'Clickbait detected', value: clickbaitCount, icon: '⚡', color: 'var(--amber)' },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.sub}>Overview of all analyzed articles</p>
      </div>

      {/* Stat cards */}
      <div className={styles.statsGrid}>
        {statCards.map(card => (
          <div key={card.label} className={styles.statCard}>
            <span className={styles.statIcon} style={{ color: card.color }}>{card.icon}</span>
            <div className={styles.statValue} style={{ color: card.color }}>{card.value}</div>
            <div className={styles.statLabel}>{card.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className={styles.chartsRow}>
        {/* Pie chart */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Real vs Fake distribution</h3>
          <p className={styles.chartSub}>Breakdown of all analyzed articles</p>
          {(stats?.total || 0) === 0 ? (
            <div className={styles.noData}>No data yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} opacity={0.9} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#1c1c28',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      color: '#f0eff8',
                      fontSize: 13,
                      fontFamily: 'Sora',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.pieLegend}>
                {pieData.map(d => (
                  <div key={d.name} className={styles.legendItem}>
                    <span className={styles.legendDot} style={{ background: d.color }} />
                    <span className={styles.legendName}>{d.name}</span>
                    <span className={styles.legendVal}>{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Area chart */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Activity over time</h3>
          <p className={styles.chartSub}>Articles analyzed per day (last 10 days)</p>
          {timeline.length === 0 ? (
            <div className={styles.noData}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={timeline} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="gradReal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--green)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--green)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradFake" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--red)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--red)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#5a5870', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5a5870', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: '#1c1c28',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#f0eff8',
                    fontSize: 13,
                    fontFamily: 'Sora',
                  }}
                />
                <Area type="monotone" dataKey="real" stroke="var(--green)" strokeWidth={2} fill="url(#gradReal)" name="Real" />
                <Area type="monotone" dataKey="fake" stroke="var(--red)" strokeWidth={2} fill="url(#gradFake)" name="Fake" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div className={styles.recentCard}>
        <h3 className={styles.chartTitle}>Recent analyses</h3>
        {history.length === 0 ? (
          <div className={styles.noData}>No analyses yet</div>
        ) : (
          <div className={styles.recentList}>
            {history.slice(0, 6).map(item => {
              const isFake = item.label === 'FAKE'
              return (
                <div key={item.id} className={styles.recentRow}>
                  <div className={`${styles.dot} ${isFake ? styles.dotFake : styles.dotReal}`} />
                  <div className={styles.recentTitle}>{item.articleTitle || 'Untitled'}</div>
                  <div className={`${styles.recentLabel} ${isFake ? styles.labelFake : styles.labelReal}`}>
                    {item.label}
                  </div>
                  <div className={styles.recentScore} style={{
                    color: item.credibilityScore > 60 ? 'var(--green)' : item.credibilityScore > 35 ? 'var(--amber)' : 'var(--red)'
                  }}>
                    {Math.round(item.credibilityScore ?? 0)}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
