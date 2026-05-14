import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getConfidenceColor } from './confidenceColors'

/**
 * Horizontally scrollable strip of cropped glyph thumbnails.
 * Uses HTML5 Canvas to crop each bbox region from the original uploaded image.
 */
export default function ExtractedGlyphs({ predictions, imageDataUrl, activeGlyphRank, onGlyphClick }) {
  const [crops, setCrops] = useState([])
  const scrollRef = useRef(null)
  /** Which prediction row (API `rank`) the detail modal is showing — bbox/stats read from `predictions`, not from derived crop state. */
  const [modalRank, setModalRank] = useState(null)

  const selectedGlyph = modalRank != null ? predictions?.find((p) => p.rank === modalRank) ?? null : null
  const modalPreview = modalRank != null ? crops.find((c) => c.rank === modalRank) : null

  useEffect(() => {
    if (!predictions?.length || !imageDataUrl) {
      setCrops([])
      return
    }

    const img = new Image()
    img.onload = () => {
      const results = predictions.map((pred) => {
        const { x, y, w, h } = pred.bbox

        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, x, y, w, h, 0, 0, w, h)

        return {
          dataUrl: canvas.toDataURL('image/png'),
          code: pred.code,
          confidence: pred.confidence,
          rank: pred.rank,
        }
      })
      setCrops(results)
    }
    img.src = imageDataUrl
  }, [predictions, imageDataUrl])

  useEffect(() => {
    if (modalRank == null || !predictions?.length) return
    const stillThere = predictions.some((p) => p.rank === modalRank)
    if (!stillThere) setModalRank(null)
  }, [predictions, modalRank])

  useEffect(() => {
    if (modalRank == null) return undefined

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setModalRank(null)
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [modalRank])

  if (!crops.length) return null

  const scrollGlyphs = (direction) => {
    const el = scrollRef.current
    if (!el) return
    const cardWidth = 110
    el.scrollBy({ left: direction * cardWidth * 3, behavior: 'smooth' })
  }

  const handleWheel = (event) => {
    const el = scrollRef.current
    if (!el) return
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault()
      el.scrollBy({ left: event.deltaY, behavior: 'auto' })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
    >
      <h4 className="section-label text-xs mb-3">𓆣 Extracted Glyphs</h4>

      {/* Scrollable strip — carousel style with controls */}
      <div className="extracted-glyphs-carousel">
        <button
          type="button"
          className="glyph-scroll-btn"
          aria-label="Scroll extracted glyphs left"
          onClick={() => scrollGlyphs(-1)}
        >
          ‹
        </button>

        <div className="extracted-glyphs-scroll-wrap">
          <div
            ref={scrollRef}
            className="extracted-glyphs-scroll"
            onWheel={handleWheel}
          >
        {crops.map((crop, i) => {
          const confColor = getConfidenceColor(crop.confidence)
          const isActive = activeGlyphRank === crop.rank
          
          return (
            <motion.button
              key={`${crop.rank}-${crop.code}`}
              type="button"
              className={`extracted-glyph-card ${isActive ? 'active' : ''}`}
              onClick={() => {
                onGlyphClick?.(crop.rank)
                setModalRank(crop.rank)
              }}
              aria-pressed={isActive}
              aria-label={`Toggle glyph ${crop.code} rank ${crop.rank}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.35,
                delay: i * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {/* Cropped thumbnail — 80×80 */}
              <div className="extracted-glyph-thumb">
                <img
                  src={crop.dataUrl}
                  alt={crop.code}
                  draggable={false}
                />
              </div>

              {/* Gardiner code */}
              <span className="extracted-glyph-code">
                {crop.code}
              </span>

              {/* Confidence */}
              <span
                className="extracted-glyph-conf"
                style={{
                  color: confColor.text,
                  textShadow: confColor.shadow || 'none',
                }}
              >
                {confColor.icon}{(crop.confidence * 100).toFixed(1)}%
              </span>
            </motion.button>
          )
        })}
          </div>
        </div>

        <button
          type="button"
          className="glyph-scroll-btn"
          aria-label="Scroll extracted glyphs right"
          onClick={() => scrollGlyphs(1)}
        >
          ›
        </button>
      </div>

      <AnimatePresence>
        {selectedGlyph && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setModalRank(null)}
          >
            <div className="glyph-detail-backdrop absolute inset-0" />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Glyph details ${selectedGlyph.code}`}
              className="glyph-detail-dialog relative z-[1] w-full max-w-4xl p-6 sm:p-8 md:p-9"
              initial={{ y: 28, scale: 0.94, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close glyph details"
                onClick={() => setModalRank(null)}
                className="glyph-detail-close absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-xl font-light leading-none"
                style={{
                  color: 'var(--gold)',
                  background: 'rgba(201, 168, 76, 0.1)',
                  border: '1px solid rgba(201, 168, 76, 0.25)',
                }}
              >
                ×
              </button>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-10 md:items-stretch pr-2 pt-1">
                <div className="glyph-detail-preview flex items-center justify-center p-3 sm:p-4">
                  {modalPreview?.dataUrl && (
                    <img
                      src={modalPreview.dataUrl}
                      alt={`Extracted glyph ${selectedGlyph.code}`}
                      className="w-full rounded-lg object-contain"
                      draggable={false}
                    />
                  )}
                </div>

                <div className="flex flex-col justify-center gap-1 md:py-2">
                  <p className="section-label text-xs mb-3">𓆣 Glyph Detail</p>
                  <div className="flex flex-wrap items-center gap-2 mb-5">
                    <span
                      className="inline-flex items-center rounded-badge px-2.5 py-1 text-xs font-mono font-semibold"
                      style={{
                        color: 'var(--gold)',
                        background: 'rgba(201, 168, 76, 0.14)',
                        border: '1px solid rgba(201, 168, 76, 0.3)',
                      }}
                    >
                      {selectedGlyph.code}
                    </span>
                    <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                      Rank #{selectedGlyph.rank}
                    </span>
                  </div>

                  <div>
                    <div className="glyph-metric-row text-sm">
                      <span style={{ color: 'var(--text-muted)' }}>Confidence Score</span>
                      <span
                        className="glyph-metric-value font-mono font-semibold"
                        style={{ color: getConfidenceColor(selectedGlyph.confidence).text }}
                      >
                        {(selectedGlyph.confidence * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="glyph-metric-row text-sm">
                      <span style={{ color: 'var(--text-muted)' }}>Bounding Box</span>
                      <span className="glyph-metric-value font-mono" style={{ color: 'var(--text-light)' }}>
                        {selectedGlyph.bbox
                          ? `X: ${selectedGlyph.bbox.x}, Y: ${selectedGlyph.bbox.y}, W: ${selectedGlyph.bbox.w}, H: ${selectedGlyph.bbox.h}`
                          : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
