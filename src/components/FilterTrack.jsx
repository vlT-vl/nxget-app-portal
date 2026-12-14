import { useCallback, useEffect, useRef, useState } from 'react'

const FilterTrack = ({ open, label, children }) => {
  const scrollRef = useRef(null)
  const [edges, setEdges] = useState({ start: false, end: false })

  const measure = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const start = el.scrollLeft > 1
    const end = el.scrollLeft < el.scrollWidth - el.clientWidth - 1
    setEdges(prev => (prev.start === start && prev.end === end ? prev : { start, end }))
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return undefined
    const onWheel = e => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    ro?.observe(el)
    return () => {
      el.removeEventListener('wheel', onWheel)
      ro?.disconnect()
    }
  }, [measure])

  return (
    <div className={`apps-track${open ? ' apps-track--open' : ''}`} inert={!open}>
      <div
        ref={scrollRef}
        className={`apps-track-scroll${edges.start ? ' apps-track-scroll--start' : ''}${edges.end ? ' apps-track-scroll--end' : ''}`}
        role="listbox"
        aria-label={label}
        onScroll={measure}
      >
        {children}
      </div>
    </div>
  )
}

export default FilterTrack
