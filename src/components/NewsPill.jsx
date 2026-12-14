import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HiOutlineChevronRight } from 'react-icons/hi2'
import NewsModal from './NewsModal.jsx'
import { useRecentApps } from './DataContext.jsx'
import { useLang } from '../lib/uiText.js'
import '../css/news.css'

const ROTATE_MS = 4500

const NewsPill = ({ onSelect }) => {
  const { t } = useLang()
  const { week, month } = useRecentApps()
  const news = week
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const nameRef = useRef(null)
  const [nameWidth, setNameWidth] = useState(null)

  useLayoutEffect(() => {
    const el = nameRef.current
    if (!el) return undefined
    const measure = () => setNameWidth(el.offsetWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [step, news])

  useEffect(() => {
    if (paused || open || news.length < 2) return undefined
    const id = setInterval(() => setStep(s => s + 1), ROTATE_MS)
    return () => clearInterval(id)
  }, [paused, open, news.length])

  if (!news.length) return null

  const current = news[step % news.length]
  const previous = step > 0 && news.length > 1 ? news[(step - 1) % news.length] : null

  const renderName = (app, state, key) => (
    <span className={`news-pill-name news-pill-name--${state}`} key={key} ref={state === 'in' ? nameRef : undefined}>
      {app.logo && <img className="news-pill-logo" src={app.logo} alt="" onError={e => { e.currentTarget.hidden = true }} />}
      <span className="news-pill-text">
        <span className="news-pill-label">{app.name}</span>
        <span className="news-pill-author">{app.publisher}</span>
      </span>
    </span>
  )

  return (
    <>
      <button type="button" className="news-pill" onClick={() => setOpen(true)} aria-haspopup="dialog" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-label={`${t('news.title')}: ${news.map(a => a.name).join(', ')}`}>
        <span className="news-pill-badge">
          <span className="news-pill-dot" aria-hidden="true" />
          {t('news.badge')}
        </span>
        <span className="news-pill-window" style={{ width: nameWidth ?? undefined }} aria-hidden="true">
          {renderName(current, 'in', `in-${step}`)}
          {previous && renderName(previous, 'out', `out-${step}`)}
        </span>
        <HiOutlineChevronRight className="news-pill-arrow" aria-hidden="true" />
      </button>
      {open && <NewsModal week={week} month={month} onSelect={onSelect} onClose={close} />}
    </>
  )
}

export default NewsPill
