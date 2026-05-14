import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useMemo } from 'react'

/* ─── Sub-components for each pipeline stage ─── */

/** Stage 1: Scanning line sweeping across the image */
function ScanningOverlay() {
  return (
    <div className="pipeline-image-overlay">
      <motion.div
        className="scan-line"
        initial={{ top: '-2px' }}
        animate={{ top: '100%' }}
            transition={{
              duration: 1.85,
              repeat: Infinity,
              ease: 'linear',
            }}
      />
      {/* Corner brackets */}
      <div className="scan-bracket scan-bracket-tl" />
      <div className="scan-bracket scan-bracket-tr" />
      <div className="scan-bracket scan-bracket-bl" />
      <div className="scan-bracket scan-bracket-br" />
    </div>
  )
}

/** Stage 2: Bounding boxes appearing one by one over the image */
function ExtractingOverlay() {
  const boxes = useMemo(
    () => [
      { x: '12%', y: '18%', w: '22%', h: '28%' },
      { x: '42%', y: '10%', w: '18%', h: '24%' },
      { x: '68%', y: '22%', w: '20%', h: '30%' },
      { x: '15%', y: '55%', w: '24%', h: '26%' },
      { x: '48%', y: '50%', w: '16%', h: '22%' },
      { x: '72%', y: '58%', w: '18%', h: '24%' },
    ],
    []
  )

  return (
    <div className="pipeline-image-overlay">
      {boxes.map((box, i) => (
        <motion.div
          key={i}
          className="extract-box"
          style={{
            left: box.x,
            top: box.y,
            width: box.w,
            height: box.h,
          }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: i * 0.4,
            duration: 0.35,
            ease: [0.34, 1.56, 0.64, 1], // spring-like overshoot
          }}
        />
      ))}
    </div>
  )
}

/** Stage 3: Three model icons lighting up with voting animation */
function VotingOverlay() {
  const models = [
    { label: 'Slot 1', icon: '𓂀' },
    { label: 'Slot 2', icon: '𓂀' },
    { label: 'Slot 3', icon: '𓂀' },
  ]

  return (
    <div className="voting-container">
      <div className="voting-models">
        {models.map((m, i) => (
          <motion.div
            key={i}
            className="voting-model-card"
            initial={{ opacity: 0.25, scale: 0.85 }}
            animate={{
              opacity: [0.25, 1, 0.7, 1],
              scale: [0.85, 1.1, 0.95, 1],
            }}
            transition={{
              delay: i * 0.7,
              duration: 1.0,
              ease: 'easeOut',
            }}
          >
            <motion.span
              className="voting-model-icon"
              animate={{
                textShadow: [
                  '0 0 0px rgba(201,168,76,0)',
                  '0 0 20px rgba(201,168,76,0.8)',
                  '0 0 8px rgba(201,168,76,0.4)',
                ],
              }}
              transition={{
                delay: i * 0.7,
                duration: 1.0,
              }}
            >
              {m.icon}
            </motion.span>
            <span className="voting-model-label">{m.label}</span>
            <motion.div
              className="voting-check"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: i * 0.7 + 0.6,
                duration: 0.3,
                ease: [0.34, 1.56, 0.64, 1],
              }}
            >
              ✓
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Convergence lines */}
      <motion.div
        className="voting-convergence"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.1, duration: 0.5 }}
      >
        <span style={{ color: 'var(--gold)', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
          CONSENSUS
        </span>
      </motion.div>
    </div>
  )
}

/** Stage 4: Hieroglyph Unicode characters cycling/fading in */
function DecodingOverlay() {
  const hieroglyphs = ['𓂀', '𓃭', '𓅓', '𓆣', '𓇯', '𓈖', '𓀀', '𓁐', '𓄿', '𓊪', '𓋴', '𓉐']
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % hieroglyphs.length)
    }, 250)
    return () => clearInterval(interval)
  }, [hieroglyphs.length])

  return (
    <div className="decoding-container">
      <div className="decoding-grid">
        {hieroglyphs.map((g, i) => (
          <motion.span
            key={i}
            className="decoding-glyph"
            animate={{
              opacity: i === activeIdx ? 1 : 0.15,
              scale: i === activeIdx ? 1.3 : 0.9,
              color: i === activeIdx ? 'var(--gold)' : 'var(--gold-dim)',
            }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {g}
          </motion.span>
        ))}
      </div>
      <motion.div
        className="decoding-output"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.6, 1] }}
        transition={{ delay: 0.5, duration: 1.5, repeat: Infinity }}
      >
        <span className="decoding-arrow">→</span>
        <span className="decoding-code">G17 · D21 · N35</span>
      </motion.div>
    </div>
  )
}

/* ─── Stage overlay selector ─── */
function StageVisual({ stageId, previewUrl }) {
  const showImage = stageId === 'segment' || stageId === 'extract'

  return (
    <div className="pipeline-visual-area">
      {showImage && previewUrl && (
        <div className="pipeline-image-wrapper">
          <img
            src={previewUrl}
            alt="Processing stela"
            className="pipeline-preview-image"
          />
          <AnimatePresence mode="wait">
            {stageId === 'segment' && (
              <motion.div
                key="scan"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ScanningOverlay />
              </motion.div>
            )}
            {stageId === 'extract' && (
              <motion.div
                key="extract"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ExtractingOverlay />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {stageId === 'classify' && <VotingOverlay />}
      {stageId === 'decode' && <DecodingOverlay />}
    </div>
  )
}

/* ─── Main PipelineLoader Component ─── */
export default function PipelineLoader({
  stages,
  currentStage,
  progress,
  previewUrl,
}) {
  const stage = stages[currentStage]

  return (
    <motion.div
      className="pipeline-loader panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Header */}
      <div className="pipeline-header">
        <span className="pipeline-eye-icon eye-spinner">𓂀</span>
        <h3 className="pipeline-title">Deciphering in Progress</h3>
      </div>

      {/* Overall progress bar */}
      <div className="pipeline-progress-track">
        <motion.div
          className="pipeline-progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* Stage indicators */}
      <div className="pipeline-stages-row">
        {stages.map((s, i) => {
          const isActive = i === currentStage
          const isPast = i < currentStage
          return (
            <div
              key={s.id}
              className={`pipeline-stage-indicator ${
                isActive ? 'active' : isPast ? 'past' : 'future'
              }`}
            >
              <motion.div
                className="pipeline-stage-dot"
                animate={{
                  scale: isActive ? [1, 1.3, 1] : 1,
                  boxShadow: isActive
                    ? [
                        '0 0 0px rgba(201,168,76,0.3)',
                        '0 0 12px rgba(201,168,76,0.7)',
                        '0 0 4px rgba(201,168,76,0.3)',
                      ]
                    : 'none',
                }}
                transition={isActive ? { duration: 1.2, repeat: Infinity } : {}}
              />
              <span className="pipeline-stage-name">{s.title}</span>
            </div>
          )
        })}
      </div>

      {/* Divider */}
      <div className="divider-gold" style={{ margin: '12px 0' }} />

      {/* Active stage visual */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stage.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="pipeline-active-stage">
            <div className="pipeline-stage-header">
              <span className="pipeline-stage-icon">{stage.icon}</span>
              <div>
                <h4 className="pipeline-stage-title">{stage.title}</h4>
                <p className="pipeline-stage-subtitle">{stage.subtitle}</p>
              </div>
            </div>

            <StageVisual stageId={stage.id} previewUrl={previewUrl} />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Hieroglyph strip */}
      <div className="hieroglyph-strip text-center mt-4">
        𓂀 𓃭 𓅓 𓆣 𓇯 𓈖 𓉐 𓊪 𓋴 𓄿
      </div>
    </motion.div>
  )
}
