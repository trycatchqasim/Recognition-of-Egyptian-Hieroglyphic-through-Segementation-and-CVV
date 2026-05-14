import { motion } from 'framer-motion'

export default function ResultImage({ base64Image, count, method }) {
  const imgSrc = `data:image/png;base64,${base64Image}`

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = imgSrc
    link.download = `hieroglyphs_${method}_annotated.png`
    link.click()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {/* Section Label */}
      <h3 className="section-label text-xs mb-3">
        𓂀 Annotated Result
      </h3>

      <div className="relative group">
        <div className="result-image-frame">
          <img
            id="annotated-image"
            src={imgSrc}
            alt="Annotated stela with detected hieroglyphs"
          />
        </div>

        {/* Download button — visible on hover */}
        <motion.button
          id="download-btn"
          onClick={handleDownload}
          className="absolute top-3 right-3 p-2.5 rounded-btn border border-gold/25 transition-all opacity-0 group-hover:opacity-100"
          style={{
            background: 'rgba(44, 24, 16, 0.85)',
            backdropFilter: 'blur(8px)',
            color: 'var(--gold)',
          }}
          whileHover={{ scale: 1.05, borderColor: 'rgba(201, 168, 76, 0.5)' }}
          whileTap={{ scale: 0.95 }}
          title="Download annotated image"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"
            />
          </svg>
        </motion.button>
      </div>

      {/* Caption */}
      <div className="flex items-center justify-center gap-2 mt-4">
        <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, transparent, rgba(201, 168, 76, 0.15))' }} />
        <p className="text-xs text-center px-3" style={{ color: 'var(--text-muted)' }}>
          Detected{' '}
          <span className="font-semibold font-mono" style={{ color: 'var(--gold)' }}>
            {count}
          </span>{' '}
          hieroglyphs · {method.toUpperCase()} · CVV Soft Voting
        </p>
        <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, rgba(201, 168, 76, 0.15), transparent)' }} />
      </div>
    </motion.div>
  )
}
