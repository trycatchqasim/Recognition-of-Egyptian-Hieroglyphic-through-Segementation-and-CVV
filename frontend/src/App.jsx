import { useState, useCallback, useEffect, useRef } from 'react'

import { motion, AnimatePresence } from 'framer-motion'
import Header from './components/Header'
import Footer from './components/Footer'
import StatsBar from './components/StatsBar'
import UploadZone from './components/UploadZone'
import MethodToggle from './components/MethodToggle'
import AnalyzeButton from './components/AnalyzeButton'
import ResultHeader from './components/ResultHeader'
import ResultImage from './components/ResultImage'
import ExtractedGlyphs from './components/ExtractedGlyphs'
import PredictionsTable from './components/PredictionsTable'
import EmptyState from './components/EmptyState'
import PipelineLoader from './components/PipelineLoader'
import useInference from './hooks/useInference'
import usePipelineStages from './hooks/usePipelineStages'

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [method, setMethod] = useState('mbrs')
  const [isConnected, setIsConnected] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [originalImageDataUrl, setOriginalImageDataUrl] = useState(null)
  const [activeGlyphRank, setActiveGlyphRank] = useState(null)
  const prevUrlRef = useRef(null)
  const { loading, result, error, apiFinished, runInference, commitResult, clearResults } =
    useInference()
  const { currentStage, stages, progress, done, reset: resetPipeline } =
    usePipelineStages(loading, apiFinished)

  // ─── Stats state (Improvement 4) ───
  const [stats, setStats] = useState({
    imagesAnalyzed: 0,
    hieroglyphsDetected: 0,
    avgConfidence: 0,
    lastMethod: '',
  })
  const totalConfRef = useRef({ sum: 0, count: 0 })

  // Update stats when a new result arrives
  useEffect(() => {
    if (result && result.status === 'success') {
      const predictions = result.predictions || []
      const confSum = predictions.reduce((s, p) => s + p.confidence, 0)
      const confCount = predictions.length

      totalConfRef.current.sum += confSum
      totalConfRef.current.count += confCount

      setStats((prev) => ({
        imagesAnalyzed: prev.imagesAnalyzed + 1,
        hieroglyphsDetected: prev.hieroglyphsDetected + confCount,
        avgConfidence:
          totalConfRef.current.count > 0
            ? (totalConfRef.current.sum / totalConfRef.current.count) * 100
            : 0,
        lastMethod: (result.method || method).toUpperCase(),
      }))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result])

  const handleConnectionChange = useCallback((connected) => {
    setIsConnected(connected)
  }, [])

  const handleFileSelect = useCallback(
    (file) => {
      setSelectedFile(file)
      clearResults()
      setActiveGlyphRank(null)

      // Create preview URL for the pipeline loader
      if (prevUrlRef.current) {
        URL.revokeObjectURL(prevUrlRef.current)
      }
      const url = URL.createObjectURL(file)
      prevUrlRef.current = url
      setPreviewUrl(url)

      // Read as a real data URL for canvas cropping in ExtractedGlyphs
      const reader = new FileReader()
      reader.onload = (e) => setOriginalImageDataUrl(e.target.result)
      reader.readAsDataURL(file)
    },
    [clearResults]
  )

  const handleAnalyze = useCallback(() => {
    if (!selectedFile) return
    resetPipeline()
    setActiveGlyphRank(null)
    runInference(selectedFile, method)
  }, [selectedFile, method, runInference, resetPipeline])

  // When pipeline stages finish AND API is done, commit the result
  useEffect(() => {
    if (done && apiFinished) {
      commitResult()
    }
  }, [done, apiFinished, commitResult])

  // Determine which view to show in the right panel
  const showPipeline = loading && !done
  const showResults = result && result.status === 'success'

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--obsidian)' }}>
      <Header onConnectionChange={handleConnectionChange} />

      {/* Stats Bar (Improvement 4) */}
      <StatsBar stats={stats} />

      {/* Main Content — two-column layout */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-9">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-7 h-full">
          {/* ─── Left Column: Control Panel (40%) ─── */}
          <motion.div
            className="lg:col-span-2 flex flex-col gap-6"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Section Label */}
            <h2 className="section-label">
              𓅓 Input
            </h2>

            {/* Upload Zone */}
            <UploadZone onFileSelect={handleFileSelect} disabled={!isConnected} />

            {/* Not Connected Banner */}
            <AnimatePresence>
              {!isConnected && (
                <motion.div
                  className="flex items-center justify-center gap-2 text-xs text-center px-4 py-2.5 rounded-btn"
                  style={{
                    background: 'rgba(201, 168, 76, 0.06)',
                    color: 'var(--gold-dim)',
                    border: '1px solid rgba(201, 168, 76, 0.12)',
                  }}
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 0 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                >
                  <span style={{ fontSize: '1rem' }}>𓈖</span>
                  <span>Paste your ngrok URL above and click Connect to start</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Decorative Divider */}
            <div className="divider-gold" />

            {/* Method Toggle */}
            <MethodToggle method={method} setMethod={setMethod} />

            {/* Analyze Button */}
            <AnalyzeButton
              onClick={handleAnalyze}
              disabled={!selectedFile || !isConnected}
              loading={loading}
              hasError={!!error}
            />

            {/* Model Stats */}
            <p className="text-xs text-center font-mono" style={{ color: 'var(--gold-dim)', opacity: 0.6 }}>
              155 classes · 3-model CVV ensemble · ConvNeXt-tiny
            </p>

            {/* Error Display */}
            <AnimatePresence>
              {error && (
                <motion.div
                  className="error-panel p-4"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-sm flex items-start gap-2">
                    <span className="text-base flex-shrink-0">𓆣</span>
                    <span>{error}</span>
                  </p>
                  <button
                    id="retry-btn"
                    className="mt-3 text-xs font-semibold px-4 py-1.5 rounded-badge border border-red-400/30 text-red-300 hover:bg-red-400/10 transition-colors"
                    onClick={handleAnalyze}
                    disabled={!selectedFile || loading}
                  >
                    Retry
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ─── Right Column: Results Panel (60%) ─── */}
          <motion.div
            className="lg:col-span-3 flex flex-col"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatePresence mode="wait">
              {showPipeline ? (
                <PipelineLoader
                  key="pipeline"
                  stages={stages}
                  currentStage={currentStage}
                  progress={progress}
                  previewUrl={previewUrl}
                />
              ) : showResults ? (
                <motion.div
                  key="results"
                  className="results-layout"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  {/* Result Header — green dot, count, method pill */}
                  <ResultHeader count={result.count} method={result.method} />

                  {/* ─── Top: Annotated Image (60%) ─── */}
                  <div className="results-image-section panel p-5 glow-hover">
                    <ResultImage
                      base64Image={result.annotated_image}
                      count={result.count}
                      method={result.method}
                    />
                  </div>

                  {/* Gold Divider */}
                  <div className="result-divider" />

                  {/* ─── Middle: Extracted Glyphs Strip (~120px) ─── */}
                  <div className="results-glyphs-section panel p-5">
                    <ExtractedGlyphs
                      predictions={result.predictions}
                      imageDataUrl={originalImageDataUrl}
                      activeGlyphRank={activeGlyphRank}
                      onGlyphClick={(rank) => setActiveGlyphRank(prev => prev === rank ? null : rank)}
                    />
                  </div>

                  {/* Gold Divider */}
                  <div className="result-divider" />

                  {/* ─── Bottom: Predictions Table (remaining) ─── */}
                  <div className="results-table-section">
                    <PredictionsTable 
                      predictions={result.predictions} 
                      activeGlyphRank={activeGlyphRank}
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  className="flex-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <EmptyState />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
