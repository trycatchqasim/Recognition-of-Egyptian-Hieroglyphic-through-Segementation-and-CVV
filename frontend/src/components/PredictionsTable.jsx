import { motion } from 'framer-motion'
import PredictionRow from './PredictionRow'

export default function PredictionsTable({ predictions, activeGlyphRank }) {
  if (!predictions || predictions.length === 0) return null

  return (
    <motion.div
      className="panel p-5 glow-hover"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.52, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-label text-xs">
          𓅓 Predictions
        </h3>
        <span className="text-xs font-mono px-2.5 py-0.5 rounded-badge"
          style={{
            color: 'var(--gold)',
            background: 'rgba(201, 168, 76, 0.08)',
            border: '1px solid rgba(201, 168, 76, 0.15)',
          }}
        >
          {predictions.length} detected
        </span>
      </div>

      <div className="overflow-y-auto max-h-[280px] rounded-lg" style={{ scrollbarGutter: 'stable' }}>
        <table className="predictions-table" id="predictions-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>Rank</th>
              <th style={{ width: '100px' }}>Code</th>
              <th style={{ width: '80px' }}>Conf.</th>
              <th>Visual</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((pred, idx) => (
              <PredictionRow 
                key={`${pred.rank}-${pred.code}`} 
                prediction={pred} 
                index={idx} 
                activeGlyphRank={activeGlyphRank}
              />
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}
