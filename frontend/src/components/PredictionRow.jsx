import { motion, useInView } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'
import { getConfidenceColor } from './confidenceColors'

export default function PredictionRow({ prediction, index, activeGlyphRank }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.3 })
  const [barWidth, setBarWidth] = useState(0)

  const { rank, code, confidence } = prediction
  const percent = (confidence * 100).toFixed(1)
  const isTop3 = rank <= 3
  const isActive = activeGlyphRank === rank
  const isDimmed = activeGlyphRank && !isActive
  const confColor = getConfidenceColor(confidence)

  // Animate bar on view
  useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => {
        setBarWidth(confidence * 100)
      }, index * 50 + 150)
      return () => clearTimeout(timer)
    }
  }, [isInView, confidence, index])

  return (
    <motion.tr
      ref={ref}
      className={isActive || (isTop3 && !activeGlyphRank) ? 'row-highlight' : ''}
      style={{ 
        background: isActive ? 'rgba(201, 168, 76, 0.1)' : 'var(--stone-raised)',
        transition: 'background 0.3s ease'
      }}
      initial={{ opacity: 0, x: -20 }}
      animate={isInView ? { opacity: isDimmed ? 0.3 : 1, x: 0 } : { opacity: 0, x: -20 }}
      transition={{ duration: 0.42, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Rank */}
      <td>
        <span
          className="text-xs font-mono"
          style={{
            color: isTop3 ? 'var(--gold)' : 'var(--text-muted)',
            fontWeight: isTop3 ? 600 : 400,
          }}
        >
          #{rank}
        </span>
      </td>

      {/* Gardiner Code */}
      <td>
        <span
          className="inline-block px-2.5 py-0.5 rounded-badge text-xs font-mono font-semibold"
          style={{
            background: isTop3
              ? 'rgba(201, 168, 76, 0.18)'
              : 'rgba(201, 168, 76, 0.1)',
            color: 'var(--gold)',
            border: isTop3
              ? '1px solid rgba(201, 168, 76, 0.35)'
              : '1px solid rgba(201, 168, 76, 0.18)',
          }}
        >
          {code}
        </span>
      </td>

      {/* Confidence — color coded */}
      <td>
        <span
          className="text-sm font-semibold font-mono"
          style={{
            color: confColor.text,
            textShadow: confColor.shadow || 'none',
          }}
        >
          {confColor.icon}{percent}%
        </span>
      </td>

      {/* Visual Bar — color coded */}
      <td className="w-40">
        <div className="confidence-bar-track">
          <div
            className="confidence-bar-fill"
            style={{
              width: `${barWidth}%`,
              background: confColor.bar,
            }}
          />
        </div>
      </td>
    </motion.tr>
  )
}
