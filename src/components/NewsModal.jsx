import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { HiOutlineArrowRight, HiOutlineSparkles, HiXMark } from 'react-icons/hi2'
import { appHash } from '../lib/appLink.js'
import { getFullSentence } from '../lib/appText.js'
import { hashHue } from '../lib/tagColor.js'
import { useLang } from '../lib/uiText.js'
import '../css/aboutmodal.css'
import '../css/news.css'

const NewsItem = ({ app, index, onOpen }) => {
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
          <span className="news-item-name">{app.name}</span>
          <span className="news-item-meta">{app.publisher} · {app.category}</span>
          <span className="news-item-desc">{getFullSentence(app, lang)}</span>
        </span>
        <HiOutlineArrowRight className="news-item-arrow" aria-hidden="true" />
      </a>
    </li>
  )
}

const startOfDay = time => new Date(time).setHours(0, 0, 0, 0)

const groupByDay = apps => {
  const groups = new Map()
  apps.forEach((app, index) => {
    const day = startOfDay(app.__addedAt)
    if (!groups.has(day)) groups.set(day, [])
    groups.get(day).push({ app, index })
  })
  return [...groups]
}

const NewsModal = ({ apps, onSelect, onClose }) => {
  const { t, lang } = useLang()

  const dayLabel = day => {
    const daysAgo = Math.round((startOfDay(Date.now()) - day) / 86400000)
    if (daysAgo === 0) return t('news.today')
    if (daysAgo === 1) return t('news.yesterday')
    return new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(day)
  }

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
          <button type="button" className="amo-close" onClick={onClose} aria-label={t('aboutModal.close')}>
            <HiXMark />
          </button>
        </div>

        <div className="news-days">
          {groupByDay(apps).map(([day, items]) => (
            <section key={day}>
              <h3 className="news-day">
                <span>{dayLabel(day)}</span>
                <span className="news-day-count">{items.length}</span>
              </h3>
              <ul className="news-list">
                {items.map(({ app, index }) => <NewsItem key={app.id} app={app} index={Math.min(index, 10)} onOpen={open} />)}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default NewsModal
