import { motion } from 'framer-motion'

const methods = [
  { key: 'mbrs', label: 'MBRS', tooltip: 'Canny edge detection + contour extraction' },
  { key: 'igsm', label: 'IGSM', tooltip: 'SAM-based segmentation with point prompts' },
]

export default function MethodToggle({ method, setMethod }) {
  const activeIndex = methods.findIndex((m) => m.key === method)

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="section-label text-xs">
        Segmentation Method
      </span>

      <div className="pill-container">
        {/* Animated sliding indicator */}
        <motion.div
          className="absolute top-[3px] bottom-[3px] rounded-badge"
          style={{
            width: `calc(50% - 3px)`,
            background: method === 'mbrs'
              ? 'linear-gradient(135deg, var(--gold), var(--gold-dim))'
              : 'linear-gradient(135deg, var(--lapis), var(--lapis-dim))',
            boxShadow: method === 'mbrs'
              ? '0 2px 12px rgba(201, 168, 76, 0.3)'
              : '0 2px 12px rgba(27, 79, 138, 0.3)',
          }}
          animate={{
            left: activeIndex === 0 ? '3px' : 'calc(50%)',
          }}
          transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.85 }}
        />

        {methods.map((m) => (
          <button
            key={m.key}
            id={`method-${m.key}`}
            className={`pill-option tooltip ${method === m.key ? 'active' : ''}`}
            data-tooltip={m.tooltip}
            onClick={() => setMethod(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  )
}
