import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeNews } from '../utils/api'
import toast from 'react-hot-toast'
import styles from './HomePage.module.css'

export default function HomePage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required')
      return
    }
    setLoading(true)
    try {
      const result = await analyzeNews({ title, content, sourceUrl })
      toast.success('Analysis complete')
      navigate(`/result/${result.id}`, { state: { result } })
    } catch (err) {
      toast.error(err.message || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.badge}>NLP Powered</div>
        <h1 className={styles.title}>
          Is this news<br />
          <span className={styles.titleAccent}>real or fake?</span>
        </h1>
        <p className={styles.subtitle}>
          Paste any article below. Our NLP engine will analyze sentiment,
          credibility signals, and clickbait patterns in seconds.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label className={styles.label}>Article headline</label>
          <input
            className={styles.input}
            type="text"
            placeholder="Paste the article title here…"
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={500}
          />
          <span className={styles.charCount}>{title.length}/500</span>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Article content</label>
          <textarea
            className={styles.textarea}
            placeholder="Paste the full article body here. The more text you provide, the more accurate the analysis…"
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={10}
          />
          <span className={styles.charCount}>{wordCount} words</span>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            Source URL <span className={styles.optional}>(optional)</span>
          </label>
          <input
            className={styles.input}
            type="url"
            placeholder="https://example.com/article"
            value={sourceUrl}
            onChange={e => setSourceUrl(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className={`${styles.btn} ${loading ? styles.btnLoading : ''}`}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className={styles.spinner} />
              Analyzing…
            </>
          ) : (
            <>
              <span>⌬</span>
              Run analysis
            </>
          )}
        </button>
      </form>

      <div className={styles.features}>
        {[
          { icon: '◈', label: 'Sentiment analysis', desc: 'Detects emotional polarity in the text' },
          { icon: '⊞', label: 'TF-IDF keywords', desc: 'Extracts the most significant terms' },
          { icon: '◎', label: 'Clickbait detection', desc: 'Flags manipulative headline patterns' },
          { icon: '⌁', label: 'Credibility score', desc: '0–100 weighted trustworthiness rating' },
        ].map(f => (
          <div key={f.label} className={styles.featureCard}>
            <span className={styles.featureIcon}>{f.icon}</span>
            <div>
              <div className={styles.featureLabel}>{f.label}</div>
              <div className={styles.featureDesc}>{f.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
