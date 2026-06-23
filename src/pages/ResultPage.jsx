import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { getById, submitFeedback } from '../utils/api'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from 'recharts'
import toast from 'react-hot-toast'
import styles from './ResultPage.module.css'

export default function ResultPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [result, setResult] = useState(location.state?.result || null)
  const [loading, setLoading] = useState(!result)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackLabel, setFeedbackLabel] = useState('')
  const [feedbackComment, setFeedbackComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!result) {
      getById(id)
        .then(setResult)
        .catch(() => toast.error('Could not load result'))
        .finally(() => setLoading(false))
    }
  }, [id])

  const handleFeedback = async () => {
    if (!feedbackLabel) { toast.error('Select a label'); return }
    setSubmitting(true)
    try {
      await submitFeedback(id, { correctLabel: feedbackLabel, comment: feedbackComment })
      toast.success('Feedback submitted — thank you!')
      setFeedbackOpen(false)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className={styles.loadingWrap}>
      <div className={styles.spinner} />
      <p>Loading result…</p>
    </div>
  )

  if (!result) return (
    <div className={styles.loadingWrap}>
      <p>Result not found.</p>
      <button className={styles.backBtn} onClick={() => navigate('/')}>Go back</button>
    </div>
  )

  const isFake = result.label === 'FAKE'
  const credScore = result.credibilityScore ?? 0
  const confScore = Math.round((result.confidenceScore ?? 0) * 100)

  // Radar chart data from signals
  const radarData = result.signals
    ? Object.entries(result.signals).map(([name, value]) => ({
        subject: name.length > 16 ? name.slice(0, 14) + '…' : name,
        value: Math.round(value),
      }))
    : []

  // Keyword bar chart data
  const keywordData = (result.topKeywords || []).slice(0, 8).map((kw, i) => ({
    word: kw,
    score: Math.max(20, 100 - i * 11),
  }))

  return (
    <div className={styles.page}>
      {/* Back */}
      <button className={styles.backBtn} onClick={() => navigate('/')}>
        ← New analysis
      </button>

      {/* Verdict hero */}
      <div className={`${styles.verdictCard} ${isFake ? styles.fake : styles.real}`}>
        <div className={styles.verdictLeft}>
          <div className={styles.verdictBadge}>
            {isFake ? '⚠ Likely Fake' : '✓ Likely Real'}
          </div>
          <h1 className={styles.verdictTitle}>
            {isFake ? 'Misinformation Detected' : 'Appears Credible'}
          </h1>
          <p className={styles.verdictExplain}>{result.explanation || result.verdict}</p>
          <div className={styles.verdictMeta}>
            {result.clickbait && (
              <span className={styles.tag}>⚡ Clickbait headline</span>
            )}
            <span className={styles.tag}>
              {result.sentiment === 'NEGATIVE' ? '↓' : result.sentiment === 'POSITIVE' ? '↑' : '→'} {result.sentiment?.toLowerCase()} sentiment
            </span>
            <span className={styles.tag}>{result.wordCount} words</span>
          </div>
        </div>

        <div className={styles.scores}>
          <ScoreRing
            value={credScore}
            label="Credibility"
            color={credScore > 60 ? 'var(--green)' : credScore > 35 ? 'var(--amber)' : 'var(--red)'}
          />
          <ScoreRing
            value={confScore}
            label="Confidence"
            color="var(--accent2)"
          />
        </div>
      </div>

      {/* Charts row */}
      <div className={styles.chartsRow}>
        {radarData.length > 0 && (
          <div className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Signal breakdown</h3>
            <p className={styles.chartSub}>Higher value = stronger fake signal</p>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                <PolarGrid stroke="rgba(255,255,255,0.07)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#9997b0', fontSize: 11, fontFamily: 'Sora' }}
                />
                <Radar
                  dataKey="value"
                  stroke={isFake ? '#ff5c7a' : '#22d3a0'}
                  fill={isFake ? 'rgba(255,92,122,0.15)' : 'rgba(34,211,160,0.12)'}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {keywordData.length > 0 && (
          <div className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Top keywords</h3>
            <p className={styles.chartSub}>Most significant terms by TF-IDF</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={keywordData} layout="vertical" margin={{ left: 8, right: 20 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="word"
                  width={90}
                  tick={{ fill: '#9997b0', fontSize: 12, fontFamily: 'DM Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{
                    background: '#1c1c28',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#f0eff8',
                    fontSize: 13,
                    fontFamily: 'Sora',
                  }}
                  formatter={(v) => [`${v}`, 'Relevance']}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {keywordData.map((_, i) => (
                    <Cell key={i} fill={`rgba(108,99,255,${1 - i * 0.1})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Details card */}
      <div className={styles.detailsCard}>
        <h3 className={styles.chartTitle}>Article details</h3>
        <div className={styles.detailGrid}>
          <Detail label="Sentiment" value={result.sentiment} />
          <Detail label="Sentiment score" value={(result.sentimentScore ?? 0).toFixed(2)} mono />
          <Detail label="Credibility score" value={`${credScore}/100`} mono />
          <Detail label="Confidence" value={`${confScore}%`} mono />
          <Detail label="Word count" value={result.wordCount} mono />
          <Detail label="Clickbait" value={result.clickbait ? 'Yes' : 'No'} />
          {result.sourceUrl && (
            <Detail label="Source URL" value={
              <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.link}>
                {result.sourceUrl}
              </a>
            } />
          )}
          <Detail label="Analyzed at" value={result.analyzedAt ? new Date(result.analyzedAt).toLocaleString() : '—'} />
        </div>
      </div>

      {/* Feedback section */}
      <div className={styles.feedbackSection}>
        <div className={styles.feedbackHeader}>
          <div>
            <h3 className={styles.feedbackTitle}>Was this analysis correct?</h3>
            <p className={styles.feedbackSub}>Your corrections help improve the model.</p>
          </div>
          {!feedbackOpen && (
            <button className={styles.feedbackToggle} onClick={() => setFeedbackOpen(true)}>
              Submit correction
            </button>
          )}
        </div>

        {feedbackOpen && (
          <div className={styles.feedbackForm}>
            <div className={styles.feedbackOptions}>
              {['REAL', 'FAKE'].map(opt => (
                <button
                  key={opt}
                  className={`${styles.feedbackOpt} ${feedbackLabel === opt ? styles.feedbackOptActive : ''} ${opt === 'REAL' ? styles.optReal : styles.optFake}`}
                  onClick={() => setFeedbackLabel(opt)}
                >
                  {opt === 'REAL' ? '✓ Real news' : '⚠ Fake news'}
                </button>
              ))}
            </div>
            <textarea
              className={styles.feedbackInput}
              placeholder="Optional comment…"
              value={feedbackComment}
              onChange={e => setFeedbackComment(e.target.value)}
              rows={3}
            />
            <div className={styles.feedbackActions}>
              <button className={styles.cancelBtn} onClick={() => setFeedbackOpen(false)}>Cancel</button>
              <button className={styles.submitBtn} onClick={handleFeedback} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ScoreRing({ value, label, color }) {
  const r = 36
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ

  return (
    <div className={styles.ring}>
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="7" />
        <circle
          cx="48" cy="48" r={r} fill="none"
          stroke={color} strokeWidth="7"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 48 48)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x="48" y="48" textAnchor="middle" dominantBaseline="central"
          fill="#f0eff8" fontSize="18" fontWeight="700" fontFamily="Sora">
          {value}
        </text>
      </svg>
      <span className={styles.ringLabel}>{label}</span>
    </div>
  )
}

function Detail({ label, value, mono }) {
  return (
    <div className={styles.detailItem}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={`${styles.detailValue} ${mono ? styles.mono : ''}`}>{value}</span>
    </div>
  )
}
