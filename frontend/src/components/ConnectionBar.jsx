import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import client, { setBaseURL } from '../api/client'

export default function ConnectionBar({ onConnectionChange }) {
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState('idle') // idle | connecting | connected | error
  const [info, setInfo] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  // Notify parent whenever connection status changes
  useEffect(() => {
    onConnectionChange?.(status === 'connected')
  }, [status, onConnectionChange])

  const handleConnect = useCallback(async () => {
    const trimmed = url.trim()
    if (!trimmed) return

    setBaseURL(trimmed)
    setStatus('connecting')
    setInfo(null)
    setErrorMsg('')

    try {
      // Step 1: Tell the Vite proxy where to forward requests
      await client.setProxyTarget(trimmed)

      // Step 2: Now hit /health through the proxy (no CORS!)
      const data = await client.checkHealth()

      if (data && data.status === 'ok') {
        setStatus('connected')
        setInfo(data)
        setErrorMsg('')
      } else {
        setStatus('error')
        setErrorMsg(
          data?.detail === 'Not Found'
            ? 'Backend is running but /health endpoint not found. Re-run the FastAPI cell in Colab.'
            : 'Backend responded but health check failed.'
        )
      }
    } catch (err) {
      setStatus('error')
      setInfo(null)

      const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Unknown error'
      if (err.response?.status === 500) {
        setErrorMsg('Backend /health crashed (500). Check Colab logs — likely NUM_CLASSES, MODELS, or CLASS_NAMES is not defined. Re-run the FastAPI cell AFTER loading models.')
      } else if (err.response?.status === 502) {
        setErrorMsg(`Cannot reach backend: ${msg}`)
      } else if (err.response?.status === 503) {
        setErrorMsg(msg)
      } else if (err.code === 'ECONNABORTED') {
        setErrorMsg('Connection timed out. Is Colab still running?')
      } else {
        setErrorMsg(msg)
      }
    }
  }, [url])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleConnect()
  }

  const statusLabel = {
    idle: 'Not connected',
    connecting: 'Connecting…',
    connected: info
      ? `Connected · ${info.classes} classes · ${info.models_loaded} models`
      : 'Connected',
    error: 'Connection failed',
  }

  const dotClass = {
    idle: 'disconnected',
    connecting: 'connecting',
    connected: 'connected',
    error: 'disconnected',
  }

  return (
    <motion.div
      className="flex flex-col items-end gap-1"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-btn px-3 py-2 border border-gold/15"
          style={{ background: 'rgba(61, 34, 24, 0.6)', backdropFilter: 'blur(8px)' }}
        >
          <input
            id="ngrok-url-input"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="https://xxxx.ngrok-free.app"
            className="bg-transparent text-xs w-56 outline-none placeholder:text-white/25 font-mono"
            style={{ color: 'var(--text-light)' }}
          />
          <button
            id="connect-btn"
            onClick={handleConnect}
            disabled={!url.trim() || status === 'connecting'}
            className="connect-btn text-xs font-semibold px-3 py-1 rounded-badge transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: status === 'connected'
                ? 'rgba(34, 197, 94, 0.15)'
                : status === 'error'
                  ? 'rgba(239, 68, 68, 0.15)'
                  : 'rgba(201, 168, 76, 0.18)',
              color: status === 'connected'
                ? '#22c55e'
                : status === 'error'
                  ? '#f87171'
                  : 'var(--gold)',
              border: status === 'connected'
                ? '1px solid rgba(34, 197, 94, 0.25)'
                : status === 'error'
                  ? '1px solid rgba(239, 68, 68, 0.25)'
                  : '1px solid rgba(201, 168, 76, 0.25)',
            }}
          >
            {status === 'connecting' ? '…' : status === 'connected' ? '✓' : status === 'error' ? 'Retry' : 'Connect'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className={`status-dot ${dotClass[status]}`} />
          <span className="text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
            {statusLabel[status]}
          </span>
        </div>
      </div>

      {/* Error detail message */}
      {status === 'error' && errorMsg && (
        <motion.p
          className="text-xs max-w-md text-right pr-1"
          style={{ color: '#fca5a5' }}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {errorMsg}
        </motion.p>
      )}
    </motion.div>
  )
}
