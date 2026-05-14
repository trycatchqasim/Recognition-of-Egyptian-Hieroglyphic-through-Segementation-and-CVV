import { motion } from 'framer-motion'

export default function Footer() {
  return (
    <motion.footer
      className="w-full bg-mahogany border-t border-gold/30 py-4 px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.8, duration: 0.5 }}
      style={{ boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.15)' }}
    >
      <div className="max-w-7xl mx-auto flex items-start justify-between gap-6">
        {/* Left — Academic citation card */}
        <div
          className="flex-1"
          style={{
            borderLeft: '3px solid #1B4F8A',
            paddingLeft: '12px',
          }}
        >
          <p
            style={{
              fontFamily: "'Fauna One', serif",
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Fuentes-Ferrer, R., Duque-Domingo, J. &amp; Herrera, P.J. (2025)
          </p>
          <p
            style={{
              fontFamily: "'Fauna One', serif",
              fontSize: '0.7rem',
              fontStyle: 'italic',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
              margin: '2px 0',
              opacity: 0.85,
            }}
          >
            "Recognition of Egyptian hieroglyphic texts through focused generic segmentation and cross-validation voting"
          </p>
          <p
            style={{
              fontFamily: "'Fauna One', serif",
              fontSize: '0.65rem',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
              margin: 0,
              opacity: 0.7,
            }}
          >
            Applied Soft Computing Journal 171 · DOI: 10.1016/j.asoc.2025.112793
          </p>
        </div>

        {/* Right — Accuracy stats */}
        <div className="flex-shrink-0 text-right">
          <span
            className="font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            Test Accuracy: 95.82% · 155 Classes · 3-Model CVV
          </span>
        </div>
      </div>
    </motion.footer>
  )
}
