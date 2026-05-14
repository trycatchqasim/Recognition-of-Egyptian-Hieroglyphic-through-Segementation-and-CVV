import { motion } from 'framer-motion'

export default function AnalyzeButton({ onClick, disabled, loading, hasError }) {
  return (
    <motion.button
      id="analyze-btn"
      className={`btn-gold w-full py-3.5 rounded-btn text-base font-display tracking-wider ${
        hasError ? 'shake' : ''
      }`}
      onClick={onClick}
      disabled={disabled || loading}
      whileTap={!disabled && !loading ? { scale: 0.975 } : {}}
      whileHover={!disabled && !loading ? { scale: 1.015 } : {}}
      transition={{ type: 'spring', stiffness: 520, damping: 28, mass: 0.85 }}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-3">
          <span className="eye-spinner text-xl">𓂀</span>
          <span>Deciphering…</span>
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2">
          <span className="text-lg">𓂀</span>
          <span>DECIPHER</span>
        </span>
      )}
    </motion.button>
  )
}
