import { useState, useCallback, useRef } from 'react'
import client from '../api/client'

/**
 * Custom hook encapsulating the predict API call,
 * loading state, result data, and error handling.
 *
 * Exposes `apiFinished` so the pipeline loader knows when
 * the response has arrived (even if stages are still animating).
 */
export default function useInference() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [apiFinished, setApiFinished] = useState(false)

  // Store the result/error internally until the pipeline animation completes
  const pendingRef = useRef(null)

  const runInference = useCallback(async (imageFile, method) => {
    setLoading(true)
    setError(null)
    setResult(null)
    setApiFinished(false)
    pendingRef.current = null

    try {
      const data = await client.predict(imageFile, method)

      if (data.status === 'error') {
        pendingRef.current = { type: 'error', value: data.message || 'Unknown error from backend.' }
      } else {
        pendingRef.current = { type: 'success', value: data }
      }
    } catch (err) {
      let msg
      if (err.code === 'ECONNABORTED') {
        msg = 'Request timed out. The backend may be processing a large image — try again.'
      } else if (err.response) {
        msg = err.response.data?.message || `Server error (${err.response.status})`
      } else if (err.request) {
        msg = 'Cannot reach the backend. Check if Colab is still running.'
      } else {
        msg = err.message || 'An unexpected error occurred.'
      }
      pendingRef.current = { type: 'error', value: msg }
    } finally {
      // Signal that the API call itself is done (pipeline stages may still be running)
      setApiFinished(true)
    }
  }, [])

  /**
   * Called by App.jsx once pipeline animation completes.
   * Flushes the pending result/error into state so the UI can render it.
   */
  const commitResult = useCallback(() => {
    const pending = pendingRef.current
    if (!pending) return

    if (pending.type === 'success') {
      setResult(pending.value)
      setError(null)
    } else {
      setError(pending.value)
      setResult(null)
    }
    setLoading(false)
    pendingRef.current = null
  }, [])

  const clearResults = useCallback(() => {
    setResult(null)
    setError(null)
    setApiFinished(false)
    pendingRef.current = null
  }, [])

  return { loading, result, error, apiFinished, runInference, commitResult, clearResults }
}
