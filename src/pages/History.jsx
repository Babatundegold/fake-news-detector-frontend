import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock, ChevronRight, AlertTriangle, CheckCircle, Filter, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { newsApi } from '../api'
import styles from './History.module.css'

export default function History() {
  const [items, setItems]     = useState([])
  const [total, setTotal]     = useState(0)
  const [page, setPage]       = useState(0)
  const [filter, setFilter]   = useState('ALL')
  const [loading, setLoading] = useState(true)
  const size = 10

  async function load(pg = 0, lbl = filter) {
    setLoading(true)
    try {npm
      const res = lbl === 'ALL'
        ? await newsApi.getHistory(pg, size)
        : await newsApi.getByLabel(lbl, pg, size)
      setItems(res.content || [])
      setTotal(res.totalElements || 0)
      setPage(pg)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0, filter) }, [filter])

  function handleFilter(val) {
    setFilter(val)
    setPage(0)
  }

  const totalPages = Math.ceil(total / size)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>History</h1>
          <p className={styles.subtitle}>{total} articles analysed</p>
        </div>
        <div className={styles.controls}>
          <div className={styles.filters}>
            {['ALL', 'REAL', 'FAKE'].map(f => (
              <button
                key={f}
                className={`${styles.filterBtn} ${filter === f ? styles.active : ''} ${f === 'REAL' ? styles.real : f === 'FAKE' ? styles.fake : ''}`}
                onClick={() => handleFilter(f)}
              >{f}</button>
            ))}
          </div>
          <button className={styles.refreshBtn} onClick={() => load(page, filter)}>
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeleton} style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>
          <Clock size={32} className={styles.emptyIcon} />
          <p>No results yet. Start by analysing an article.</p>
          <Link to="/" className={styles.emptyLink}>Go analyse →</Link>
        </div>
      ) : (
        <>
          <div className={styles.list}>
            {items.map((item, i) => (
              <Link
                key={item.id}
                to={`/history/${item.id}`}
                className={styles.item}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className={`${styles.itemIcon} ${item.label === 'FAKE' ? styles.fakeIcon : styles.realIcon}`}>
                  {item.label === 'FAKE'
                    ? <AlertTriangle size={14} />
                    : <CheckCircle size={14} />
                  }
                </div>
                <div className={styles.itemBody}>
                  <div className={styles.itemTitle}>{item.articleTitle}</div>
                  <div className={styles.itemMeta}>
                    <span className={`${styles.label} ${item.label === 'FAKE' ? styles.fakeBadge : styles.realBadge}`}>
                      {item.label}
                    </span>
                    <span className={styles.metaText}>{item.sentiment}</span>
                    <span className={styles.metaText}>Credibility {Math.round(item.credibilityScore)}</span>
                    <span className={styles.metaDate}>
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className={styles.arrow} />
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                className={styles.pageBtn}
                disabled={page === 0}
                onClick={() => load(page - 1)}
              >← Prev</button>
              <span className={styles.pageInfo}>{page + 1} / {totalPages}</span>
              <button
                className={styles.pageBtn}
                disabled={page >= totalPages - 1}
                onClick={() => load(page + 1)}
              >Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
