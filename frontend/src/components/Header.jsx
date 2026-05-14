import { motion } from 'framer-motion'
import ConnectionBar from './ConnectionBar'

export default function Header({ onConnectionChange }) {
  return (
    <motion.header
      className="w-full bg-mahogany border-b border-gold/30"
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ boxShadow: '0 4px 24px rgba(0, 0, 0, 0.3)' }}
    >
      {/* Decorative hieroglyph strip */}
      <div className="hieroglyph-strip text-center py-1.5 border-b border-gold/10 select-none tracking-[0.6em]">
        𓂀 𓃭 𓅓 𓆣 𓇯 𓈖 𓉐 𓊪
      </div>

      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        {/* Left — Title */}
        <div className="flex-shrink-0">
          <h1
            className="font-display text-2xl font-bold tracking-wide"
            style={{ color: 'var(--gold)', textShadow: '0 2px 12px rgba(201, 168, 76, 0.15)' }}
          >
            𓂀 Egyptian Hieroglyph Recognition
          </h1>
          <p className="text-xs mt-1 tracking-widest font-body" style={{ color: 'var(--text-muted)' }}>
            CVV Ensemble · ConvNeXt-tiny · SAM · 95.82% Accuracy
          </p>
        </div>

        {/* Right — Connection */}
        <ConnectionBar onConnectionChange={onConnectionChange} />
      </div>
    </motion.header>
  )
}
