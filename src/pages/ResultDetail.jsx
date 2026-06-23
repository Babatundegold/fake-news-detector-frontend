import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, AlertTriangle, CheckCircle, MessageSquare, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { newsApi } from '../api'
import SignalBars from '../components/SignalBars'
import CredibilityRing from '../components/CredibilityRing'
import styles from './ResultDetail.module.css'

export default function ResultDetail() {
  const { id } = useParams()
  const [item, setItem]           = useState(null)
  const [loading, setLoading]     = useState(true)
  const [feedback, setFeedback]   = useState('')
  const [comment, setComment]     = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    newsApi.getById(id)
      .then(setItem)
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [id])

  async function handleFeedback(e) {
    e.preventDefault()
    if (!feedback) return
    setSubmitting(true)
    try {
      await newsApi.submitFeedback(id, { correctLabel: feedback, comment })
      setSubmitted(true)
      toast.success('Feedback submitted — thank you!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className={styles.loadingPage}>
      <div className={styles.loadingSpinner} />
    </div>
  )

  if (!item) return (
    <div className={styles.errorPage}>
      <p>Result not found.</p>
      <Link to="/history">← Back to history</Link>
    </div>
  )

  const isFake = item.label === 'FAKE'
  const date = item.createdAt
    ? new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—'

  return (
    <div className={styles.page}>
      <Link to="/history" className={styles.back}>
        <ArrowLeft size={15} />
        <span>Back to history</span>
      </Link>

      <div className={styles.header}>
        <div className={`${styles.verdict} ${isFake ? styles.fake : styles.real}`}>
          {isFake ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
          <span>{item.label}</span>
        </div>
        <h1 className={styles.title}>{item.articleTitle}</h1>
        <div className={styles.meta}>
          <span>{date}</span>
          {item.sourceUrl && (
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
              <ExternalLink size={12} /> Source
            </a>
          )}
        </div>
      </div>

      {/* Score row */}
      <div className={styles.scoreRow}>
        <div className={styles.scoreCard}>
          <CredibilityRing score={item.credibilityScore} isFake={isFake} />
          <div>
            <div className={styles.scoreLabel}>Credibility</div>
            <div className={styles.scoreValue}>{Math.round(item.credibilityScore)} / 100</div>
          </div>
        </div>
        <div className={styles.scoreCard}>
          <div className={styles.scoreNum}>{Math.round(item.confidenceScore * 100)}%</div>
          <div>
            <div className={styles.scoreLabel}>Confidence</div>
            <div className={styles.scoreNote}>model certainty</div>
          </div>
        </div>
        <div className={styles.scoreCard}>
          <div className={styles.scoreNum} style={{ color: item.sentiment === 'NEGATIVE' ? 'var(--fake)' : item.sentiment === 'POSITIVE' ? 'var(--real)' : 'var(--muted)' }}>
            {item.sentiment?.[0]}
            <span style={{ fontSize: 16, fontWeight: 400 }}>{item.sentiment?.slice(1).toLowerCase()}</span>
          </div>
          <div>
            <div className={styles.scoreLabel}>Sentiment</div>
            <div className={styles.scoreNote}>score {item.sentimentScore?.toFixed(2)}</div>
          </div>
        </div>
        <div className={styles.scoreCard}>
          <div className={styles.scoreNum} style={{ color: item.clickbait ? 'var(--warn)' : 'var(--real)' }}>
            {item.clickbait ? 'YES' : 'NO'}
          </div>
          <div>
            <div className={styles.scoreLabel}>Clickbait</div>
            <div className={styles.scoreNote}>{item.wordCount} words</div>
          </div>
        </div>
      </div>

      {/* Signals */}
      {item.signalBreakdown && Object.keys(item.signalBreakdown).length > 0 && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Signal breakdown</div>
          <SignalBars signals={item.signalBreakdown} />
        </div>
      )}

      {/* Keywords */}
      {item.topKeywords?.length > 0 && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Key terms</div>
          <div className={styles.keywords}>
            {item.topKeywords.map(kw => (
              <span key={kw} className={styles.keyword}>{kw}</span>
            ))}
          </div>
        </div>
      )}

      {/* Content preview */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>Article content</div>
        <p className={styles.contentPreview}>{item.articleContent?.slice(0, 600)}{item.articleContent?.length > 600 ? '…' : ''}</p>
      </div>

      {/* Feedback */}
      {!submitted ? (
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            <MessageSquare size={13} style={{ display: 'inline', marginRight: 6 }} />
            Was our verdict correct?
          </div>
          <form className={styles.feedbackForm} onSubmit={handleFeedback}>
            <div className={styles.feedbackOptions}>
              {['REAL', 'FAKE'].map(opt => (
                <label key={opt} className={`${styles.feedbackOpt} ${feedback === opt ? styles.selected : ''} ${opt === 'REAL' ? styles.optReal : styles.optFake}`}>
                  <input
                    type="radio"
                    name="feedback"
                    value={opt}
                    checked={feedback === opt}
                    onChange={() => setFeedback(opt)}
                    style={{ display: 'none' }}
                  />
                  {opt}
                </label>
              ))}
            </div>
            <input
              className={styles.commentInput}
              placeholder="Optional comment…"
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
            <button className={styles.feedbackBtn} type="submit" disabled={!feedback || submitting}>
              {submitting ? 'Submitting…' : 'Submit feedback'}
            </button>
          </form>
        </div>
      ) : (
        <div className={styles.feedbackDone}>
          <CheckCircle size={16} style={{ color: 'var(--real)' }} />
          Feedback recorded. Thank you for helping improve accuracy.
        </div>
      )}
    </div>
  )
}
