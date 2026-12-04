import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { HiOutlineChevronLeft, HiOutlineChevronRight, HiXMark } from 'react-icons/hi2'
import { useLang } from '../lib/uiText.js'
import '../css/screenshots.css'

const Lightbox = ({ shots, index, name, onMove, onClose }) => {
  const { t } = useLang()
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onMove, onClose])

  const stop = (e, step) => {
    e.stopPropagation()
    onMove(step)
  }

  return createPortal(
    <div className="shot-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={name}>
      <button type="button" className="shot-btn shot-btn--close" onClick={onClose} aria-label={t('appDetail.closeShot')}><HiXMark /></button>
      <img key={index} className="shot-full" src={shots[index]} alt={`${name} ${index + 1}`} onClick={e => e.stopPropagation()} />
      {shots.length > 1 && (
        <>
          <button type="button" className="shot-btn shot-btn--prev" onClick={e => stop(e, -1)} aria-label={t('appDetail.previousShot')}><HiOutlineChevronLeft /></button>
          <button type="button" className="shot-btn shot-btn--next" onClick={e => stop(e, 1)} aria-label={t('appDetail.nextShot')}><HiOutlineChevronRight /></button>
          <span className="shot-count">{index + 1} / {shots.length}</span>
        </>
      )}
    </div>,
    document.body
  )
}

const screenshotUrls = app => (Array.isArray(app.screenshots) ? app.screenshots : [])
  .filter(url => typeof url === 'string' && /^https:\/\//.test(url))

const AppScreenshots = ({ app }) => {
  const { t } = useLang()
  const [failed, setFailed] = useState([])
  const [open, setOpen] = useState(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const stripRef = useRef(null)
  const shots = [...new Set(screenshotUrls(app))].filter(url => !failed.includes(url))
  const count = shots.length

  const updateEdges = useCallback(() => {
    const el = stripRef.current
    if (!el) return
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 })
  }, [])

  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [count, updateEdges])

  const move = useCallback(step => setOpen(i => (i + step + count) % count), [count])
  const close = useCallback(() => setOpen(null), [])
  const scroll = dir => stripRef.current?.scrollBy({ left: dir * stripRef.current.clientWidth * 0.8, behavior: 'smooth' })
  const drop = url => setFailed(list => [...list, url])

  if (!count) return null

  return (
    <div className="detail-info shots-card rv fx-glow">
      <h2 className="detail-info-title">{t('appDetail.screenshots')}</h2>
      <div className="shots-wrap">
        <div className="shots-strip" ref={stripRef} onScroll={updateEdges}>
          {shots.map((url, i) => (
            <button type="button" className="shot" key={url} style={{ '--n': i }} onClick={() => setOpen(i)}>
              <img src={url} alt={`${app.name} ${i + 1}`} loading="lazy" onLoad={updateEdges} onError={() => drop(url)} />
            </button>
          ))}
        </div>
        {!edges.start && <button type="button" className="shot-btn shots-nav shots-nav--prev" onClick={() => scroll(-1)} aria-label={t('appDetail.previousShot')}><HiOutlineChevronLeft /></button>}
        {!edges.end && <button type="button" className="shot-btn shots-nav shots-nav--next" onClick={() => scroll(1)} aria-label={t('appDetail.nextShot')}><HiOutlineChevronRight /></button>}
      </div>
      {open !== null && shots[open] && <Lightbox shots={shots} index={open} name={app.name} onMove={move} onClose={close} />}
    </div>
  )
}

export default AppScreenshots
