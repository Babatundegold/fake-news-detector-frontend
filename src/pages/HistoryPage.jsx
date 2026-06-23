import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHistory, getByLabel } from '../utils/api'
import toast from 'react-hot-toast'
import styles from './HistoryPage.module.css'

const LABELS = ['ALL', 'REAL', 'FAKE']

export default function HistoryPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [filter, setFilter] = useState('ALL')
  const navigate = useNavigate()

  const load = async (p = 0, f = filter) => {
    setLoading(true)
    try {
      const res = f === 'ALL' ? await getHistory(p) : await getByLabel(f, p)
      setData(res)
    } catch {
      toast.error('Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0, filter) }, [filter])

  const handlePage = (p) => { setPage(p); load(p, filter) }

  const items = data?.content || []
  const totalPages = data?.totalPages || 0

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Analysis history</h1>
          <p className={styles.sub}>
            {data?.totalElements ?? '…'} articles analyzed
          </p>
        </div>

        <div className={styles.filters}>
          {LABELS.map(l => (
            <button
              key={l}
              className={`${styles.filterBtn} ${filter === l ? styles.filterActive : ''} ${l === 'FAKE' ? styles.filterFake : l === 'REAL' ? styles.filterReal : ''}`}
              onClick={() => { setFilter(l); setPage(0) }}
            >
              {l === 'ALL' ? '◈ All' : l === 'REAL' ? '✓ Real' : '⚠ Fake'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className={styles.loadingRow}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeleton} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>◎</span>
          <p>No analyses yet.</p>
          <button className={styles.analyzeBtn} onClick={() => navigate('/')}>
            Analyze your first article
          </button>
        </div>
      ) : (
        <div className={styles.list}>
          {items.map(item => (
            <HistoryRow key={item.id} item={item} onClick={() => navigate(`/result/${item.id}`)} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            disabled={page === 0}
            onClick={() => handlePage(page - 1)}
          >← Prev</button>
          <span className={styles.pageInfo}>
            Page {page + 1} of {totalPages}
          </span>
          <button
            className={styles.pageBtn}
            disabled={page >= totalPages - 1}
            onClick={() => handlePage(page + 1)}
          >Next →</button>
        </div>
      )}
    </div>
  )
}

function HistoryRow({ item, onClick }) {
  const isFake = item.label === 'FAKE'
  const date = item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  }) : '—'

  return (
    <div className={styles.row} onClick={onClick}>
      <div className={`${styles.rowLabel} ${isFake ? styles.labelFake : styles.labelReal}`}>
        {isFake ? '⚠' : '✓'}
      </div>

      <div className={styles.rowBody}>
        <div className={styles.rowTitle}>{item.articleTitle || 'Untitled article'}</div>
        <div className={styles.rowMeta}>
          <span>{date}</span>
          <span>·</span>
          <span>{item.wordCount ?? '—'} words</span>
          <span>·</span>
          <span className={`${styles.sentiment} ${item.sentiment === 'NEGATIVE' ? styles.sentNeg : item.sentiment === 'POSITIVE' ? styles.sentPos : ''}`}>
            {item.sentiment?.toLowerCase() ?? 'neutral'}
          </span>
          {item.isClickbait && <><span>·</span><span className={styles.clickbaitTag}>clickbait</span></>}
        </div>
      </div>

      <div className={styles.rowRight}>
        <div className={styles.credScore} style={{
          color: item.credibilityScore > 60 ? 'var(--green)' : item.credibilityScore > 35 ? 'var(--amber)' : 'var(--red)'
        }}>
          {Math.round(item.credibilityScore ?? 0)}
        </div>
        <div className={styles.credLabel}>credibility</div>
        <span className={styles.arrow}>→</span>
      </div>
    </div>
  )
}
