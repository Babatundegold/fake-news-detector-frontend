import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Link2, AlertTriangle, CheckCircle, Loader2, ChevronRight, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import { newsApi } from '../api'
import SignalBars from '../components/SignalBars'
import CredibilityRing from '../components/CredibilityRing'
import styles from './Analyze.module.css'

export default function Analyze() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [scanning, setScanning] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required')
      return
    }
    setLoading(true)
    setScanning(true)
    setResult(null)

    try {
      const data = await newsApi.analyze({ title, content, sourceUrl: sourceUrl || undefined })
      setTimeout(() => {
        setResult(data)
        setScanning(false)
        setLoading(false)
      }, 600)
    } catch (err) {
      toast.error(err.message)
      setLoading(false)
      setScanning(false)
    }
  }

  function handleReset() {
    setResult(null)
    setTitle('')
    setContent('')
    setSourceUrl('')
  }

  const isFake = result?.label === 'FAKE'

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerBadge}>
          <Zap size={12} />
          <span>NLP-powered analysis</span>
        </div>
        <h1 className={styles.title}>Is it real?</h1>
        <p className={styles.subtitle}>
          Paste an article's headline and body text. Our NLP engine analyses sentiment,
          credibility signals, and clickbait patterns in seconds.
        </p>
      </div>

      {!result ? (
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label}>Headline</label>
            <input
              className={styles.input}
              type="text"
              placeholder="Paste the article headline here…"
              value={title}
              onChange={e => setTitle(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Article content
              <span className={styles.labelHint}>{content.trim().split(/\s+/).filter(Boolean).length} words</span>
            </label>
            <textarea
              className={styles.textarea}
              placeholder="Paste the full article body here. More text gives a more accurate result…"
              value={content}
              onChange={e => setContent(e.target.value)}
              disabled={loading}
              rows={10}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Source URL <span className={styles.labelOptional}>optional</span>
            </label>
            <div className={styles.inputIcon}>
              <Link2 size={14} className={styles.inputIconEl} />
              <input
                className={`${styles.input} ${styles.inputWithIcon}`}
                type="url"
                placeholder="https://example.com/article"
                value={sourceUrl}
                onChange={e => setSourceUrl(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <button className={styles.submitBtn} type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className={styles.spinner} />
                <span>Analysing…</span>
              </>
            ) : (
              <>
                <Search size={16} />
                <span>Analyse article</span>
              </>
            )}
          </button>
        </form>
      ) : (
        <div className={styles.result} style={{ animation: 'fadeUp 0.4s ease' }}>
          {/* Verdict banner */}
          <div className={`${styles.verdictBanner} ${isFake ? styles.fake : styles.real}`}>
            <div className={styles.verdictLeft}>
              {isFake
                ? <AlertTriangle size={28} />
                : <CheckCircle size={28} />
              }
              <div>
                <div className={styles.verdictLabel}>{result.label}</div>
                <div className={styles.verdictSub}>{result.explanation}</div>
              </div>
            </div>
            <div className={styles.verdictRight}>
              <CredibilityRing score={result.credibilityScore} isFake={isFake} />
            </div>
          </div>

          {/* Stats row */}
          <div className={styles.statsRow}>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{Math.round(result.confidenceScore * 100)}%</div>
              <div className={styles.statLabel}>Confidence</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue} style={{ color: result.sentiment === 'NEGATIVE' ? 'var(--fake)' : result.sentiment === 'POSITIVE' ? 'var(--real)' : 'var(--muted)' }}>
                {result.sentiment}
              </div>
              <div className={styles.statLabel}>Sentiment</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue} style={{ color: result.clickbait ? 'var(--warn)' : 'var(--real)' }}>
                {result.clickbait ? 'YES' : 'NO'}
              </div>
              <div className={styles.statLabel}>Clickbait</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{result.wordCount}</div>
              <div className={styles.statLabel}>Words</div>
            </div>
          </div>

          {/* Signal breakdown */}
          {result.signals && Object.keys(result.signals).length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Signal breakdown</div>
              <SignalBars signals={result.signals} />
            </div>
          )}

          {/* Top keywords */}
          {result.topKeywords?.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Key terms detected</div>
              <div className={styles.keywords}>
                {result.topKeywords.map(kw => (
                  <span key={kw} className={styles.keyword}>{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className={styles.actions}>
            <button className={styles.resetBtn} onClick={handleReset}>
              Analyse another
            </button>
            <Link to={`/history/${result.id}`} className={styles.detailLink}>
              View full report <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
