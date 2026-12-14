import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { HiOutlineArrowRight, HiOutlineSparkles, HiXMark } from 'react-icons/hi2'
import { appHash } from '../lib/appLink.js'
import { getFullSentence } from '../lib/appText.js'
import { hashHue } from '../lib/tagColor.js'
import { useLang } from '../lib/uiText.js'
import '../css/aboutmodal.css'
import '../css/news.css'

const NewsItem = ({ app, date, index, onOpen }) => {
  const { lang } = useLang()
  const [logoFailed, setLogoFailed] = useState(false)

  const handleClick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    onOpen(app)
  }

  return (
    <li style={{ '--n': index }}>
      <a className="news-item" href={appHash(app.id)} onClick={handleClick}>
        {!logoFailed && app.logo ? (
          <img className="news-item-logo" src={app.logo} alt="" onError={() => setLogoFailed(true)} />
        ) : (
          <span className="news-item-logo news-item-badge" style={{ '--badge-hue': hashHue(app.name) }}>
            {app.name.charAt(0)}
          </span>
        )}
        <span className="news-item-body">
          <span className="news-item-date">{date}</span>
          <span className="news-item-name">{app.name}</span>
          <span className="news-item-meta">{app.publisher} · {app.category}</span>
          <span className="news-item-desc">{getFullSentence(app, lang)}</span>
        </span>
        <HiOutlineArrowRight className="news-item-arrow" aria-hidden="true" />
      </a>
    </li>
  )
}

const NewsModal = ({ week, month, onSelect, onClose }) => {
  const { t, lang } = useLang()
  const [range, setRange] = useState('week')
  const ranges = [
    { id: 'week', label: t('news.week'), apps: week },
    { id: 'month', label: t('news.month'), apps: month },
  ]
  const { apps } = ranges.find(r => r.id === range)
  const fullDate = new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const open = app => {
    onClose()
    onSelect(app)
  }

  return createPortal(
    <div className="amo-overlay" onClick={onClose}>
      <div className="amo-card news-card" role="dialog" aria-modal="true" aria-labelledby="news-title" onClick={e => e.stopPropagation()}>
        <div className="amo-header">
          <div className="amo-header-left">
            <HiOutlineSparkles className="amo-header-icon" />
            <div>
              <span className="amo-eyebrow">{t('news.eyebrow')}</span>
              <h2 className="amo-title" id="news-title">{t('news.title')}</h2>
            </div>
          </div>
          <div className="news-ranges" role="group" aria-label={t('news.title')}>
            {ranges.map(r => (
              <button type="button" key={r.id} className="news-range" aria-pressed={r.id === range} disabled={!r.apps.length} onClick={() => setRange(r.id)}>
                {r.label}
                <span className="news-range-count">{r.apps.length}</span>
              </button>
            ))}
          </div>
          <button type="button" className="amo-close" onClick={onClose} aria-label={t('aboutModal.close')}>
            <HiXMark />
          </button>
        </div>

        <div className="news-pages" key={range}>
          <ul className="news-list">
            {apps.map((app, index) => <NewsItem key={app.id} app={app} date={fullDate.format(app.__addedAt)} index={index % 9} onOpen={open} />)}
          </ul>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default NewsModal
