import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

const orbitGlyphs = ['𓂀', '𓃭', '𓅓', '𓆣', '𓇯', '𓈖', '𓉐', '𓊪']

/**
 * Eye of Ra SVG — detailed, outlined version for the idle state center.
 */
function EyeOfRaSVG() {
  return (
    <svg
      viewBox="0 0 120 80"
      width="100"
      height="67"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer eye shape */}
      <path
        d="M10 40 Q30 10 60 10 Q90 10 110 40 Q90 70 60 70 Q30 70 10 40Z"
        stroke="var(--gold)"
        strokeWidth="2.5"
        fill="none"
        strokeLinejoin="round"
      />
      {/* Inner iris circle */}
      <circle
        cx="60"
        cy="40"
        r="16"
        stroke="var(--gold)"
        strokeWidth="2"
        fill="rgba(201, 168, 76, 0.08)"
      />
      {/* Pupil */}
      <circle
        cx="60"
        cy="40"
        r="7"
        fill="var(--gold)"
        opacity="0.7"
      />
      {/* Pupil highlight */}
      <circle cx="57" cy="37" r="2.5" fill="var(--gold-bright)" opacity="0.6" />
      {/* Teardrop / falcon marking */}
      <path
        d="M60 56 Q58 64 54 72 Q56 68 60 66 Q64 68 66 72 Q62 64 60 56Z"
        stroke="var(--gold)"
        strokeWidth="1.5"
        fill="rgba(201, 168, 76, 0.15)"
      />
      {/* Brow line */}
      <path
        d="M20 32 Q40 8 60 8 Q80 8 100 32"
        stroke="var(--gold-dim)"
        strokeWidth="1.2"
        fill="none"
        opacity="0.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function EmptyState() {
  const radius = 90 // orbit radius in px
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { stiffness: 80, damping: 18, mass: 0.9 })
  const springY = useSpring(mouseY, { stiffness: 80, damping: 18, mass: 0.9 })
  const orbitX = useTransform(springX, (v) => v * 0.55)
  const orbitY = useTransform(springY, (v) => v * 0.55)
  const eyeX = useTransform(springX, (v) => v * 0.25)
  const eyeY = useTransform(springY, (v) => v * 0.25)

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left - rect.width / 2) / rect.width
    const y = (e.clientY - rect.top - rect.height / 2) / rect.height
    mouseX.set(x * 10)
    mouseY.set(y * 10)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <motion.div
      className="panel h-full flex flex-col items-center justify-center p-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      style={{ minHeight: '460px' }}
    >
      {/* Orbital assembly: rotating glyphs + breathing eye */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: 240, height: 240 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Rotating orbit ring of 8 hieroglyphs */}
        <motion.div
          className="absolute inset-0"
          style={{ x: orbitX, y: orbitY }}
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        >
          {orbitGlyphs.map((g, i) => {
            const angle = (i / orbitGlyphs.length) * 2 * Math.PI - Math.PI / 2
            const x = Math.cos(angle) * radius
            const y = Math.sin(angle) * radius
            return (
              <span
                key={i}
                className="absolute text-xl select-none"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                  color: 'rgba(201, 168, 76, 0.3)',
                }}
              >
                {g}
              </span>
            )
          })}
        </motion.div>

        {/* Center Eye of Ra with breathing glow */}
        <motion.div
          animate={{
            opacity: [0.4, 1, 0.4],
            scale: [0.95, 1, 0.95],
          }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: [0.45, 0, 0.55, 1],
          }}
          style={{
            x: eyeX,
            y: eyeY,
            filter: 'drop-shadow(0 0 18px rgba(201, 168, 76, 0.35))',
            zIndex: 2,
          }}
        >
          <EyeOfRaSVG />
        </motion.div>
      </div>

      {/* Text below */}
      <p
        className="text-sm text-center mt-6"
        style={{
          fontFamily: "'Philosopher', serif",
          fontStyle: 'italic',
          color: 'var(--gold-dim)',
          letterSpacing: '0.04em',
        }}
      >
        Awaiting stela image
      </p>
    </motion.div>
  )
}
