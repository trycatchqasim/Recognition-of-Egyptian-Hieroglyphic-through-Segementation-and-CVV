import { motion } from 'framer-motion'

/**
 * Result panel header — green pulsing dot, count, and method pill badge.
 */
export default function ResultHeader({ count, method }) {
  const isIgsm = method?.toLowerCase() === 'igsm'

  return (
    <motion.div
      className="flex items-center gap-3 mb-4"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Green pulsing dot */}
      <span className="status-dot connected" />

      {/* Count text */}
      <span
        className="text-sm"
        style={{
          fontFamily: "'Fauna One', serif",
          color: 'var(--text-primary)',
          letterSpacing: '0.02em',
        }}
      >
        <strong
          style={{
            fontFamily: "'Philosopher', serif",
            fontWeight: 700,
            color: 'var(--gold)',
          }}
        >
          {count}
        </strong>{' '}
        hieroglyphs detected
      </span>

      {/* Method pill badge */}
      <span
        className="px-3 py-0.5 rounded-badge text-xs"
        style={{
          fontFamily: "'Philosopher', serif",
          fontWeight: 700,
          fontVariant: 'small-caps',
          letterSpacing: '0.08em',
          background: isIgsm ? '#1B4F8A' : 'var(--gold)',
          color: isIgsm ? '#E8D5B0' : 'var(--stone)',
          boxShadow: isIgsm
            ? '0 2px 8px rgba(27, 79, 138, 0.3)'
            : '0 2px 8px rgba(201, 168, 76, 0.3)',
        }}
      >
        {method?.toUpperCase()}
      </span>
    </motion.div>
  )
}
