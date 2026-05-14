import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/**
 * Animated number counter — counts from previous value to new value over 600ms.
 */
function AnimatedNumber({ value, suffix = '', decimals = 0 }) {
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(value)
  const rafRef = useRef(null)

  useEffect(() => {
    const from = prevRef.current
    const to = value
    if (from === to) return

    const startTime = performance.now()
    const duration = 600

    function tick(now) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = from + (to - from) * eased
      setDisplay(current)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        prevRef.current = to
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [value])

  const formatted = decimals > 0
    ? display.toFixed(decimals)
    : Math.round(display).toString()

  return <>{formatted}{suffix}</>
}

const dividerStyle = {
  width: '1px',
  alignSelf: 'stretch',
  background: 'linear-gradient(180deg, transparent, rgba(201, 168, 76, 0.2), transparent)',
}

export default function StatsBar({ stats }) {
  const { imagesAnalyzed, hieroglyphsDetected, avgConfidence, lastMethod } = stats

  const items = [
    {
      icon: '𓂀',
      label: 'Images Analyzed',
      value: imagesAnalyzed,
      render: <AnimatedNumber value={imagesAnalyzed} />,
    },
    {
      icon: '𓆣',
      label: 'Hieroglyphs Detected',
      value: hieroglyphsDetected,
      render: <AnimatedNumber value={hieroglyphsDetected} />,
    },
    {
      icon: '◈',
      label: 'Avg Confidence',
      value: avgConfidence,
      render: avgConfidence > 0
        ? <AnimatedNumber value={avgConfidence} decimals={1} suffix="%" />
        : '—',
    },
    {
      icon: '⟁',
      label: 'Last Method',
      value: lastMethod,
      render: lastMethod || '—',
    },
  ]

  return (
    <motion.div
      className="w-full"
      style={{
        background: 'var(--stone)',
        borderTop: '1px solid rgba(201, 168, 76, 0.15)',
        borderBottom: '1px solid rgba(201, 168, 76, 0.15)',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.4 }}
    >
      <div
        className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between"
      >
        {items.map((item, i) => (
          <div key={item.label} className="flex items-center" style={{ flex: 1 }}>
            <div className="flex items-center gap-3 w-full justify-center">
              <span className="text-sm select-none" style={{ color: 'var(--gold-dim)' }}>
                {item.icon}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-xs"
                  style={{
                    fontFamily: "'Fauna One', serif",
                    color: 'var(--text-muted)',
                    letterSpacing: '0.03em',
                  }}
                >
                  {item.label}
                </span>
                <span
                  className="text-sm"
                  style={{
                    fontFamily: "'Philosopher', serif",
                    fontWeight: 700,
                    color: 'var(--gold)',
                    minWidth: '20px',
                  }}
                >
                  {item.render}
                </span>
              </div>
            </div>
            {i < items.length - 1 && <div style={dividerStyle} />}
          </div>
        ))}
      </div>
    </motion.div>
  )
}
