import axios from 'axios'

/**
 * API Client for Egyptian Hieroglyph Recognition
 *
 * All requests go through the Vite dev server proxy at /proxy/*
 * to completely bypass CORS issues with ngrok free tier.
 *
 * Flow:
 *   Browser → localhost:5173/proxy/health → Vite server → ngrok → FastAPI
 *   (no cross-origin = no CORS)
 */

let backendUrl = '' // stored for display purposes only

export const setBaseURL = (url) => {
  let cleanUrl = url.trim().replace(/\/+$/, '')
  if (!cleanUrl.startsWith('http')) {
    cleanUrl = `https://${cleanUrl}`
  }
  backendUrl = cleanUrl
}

export const getBaseURL = () => backendUrl

const client = {
  /**
   * Configure the server-side proxy target.
   * This tells the Vite dev server where to forward /proxy/* requests.
   */
  setProxyTarget: async (url) => {
    const response = await axios.post('/proxy/set-target', { url }, {
      timeout: 5000,
    })
    return response.data
  },

  /**
   * GET /health — verify backend connection
   * Routed through: /proxy/health → ngrokURL/health
   */
  checkHealth: async () => {
    const response = await axios.get('/proxy/health', {
      timeout: 15000,
    })
    return response.data
  },

  /**
   * POST /predict — run inference on uploaded stela image
   * Routed through: /proxy/predict → ngrokURL/predict
   */
  predict: async (imageFile, method = 'mbrs') => {
    const formData = new FormData()
    formData.append('image', imageFile)
    formData.append('method', method)

    const response = await axios.post('/proxy/predict', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    })
    return response.data
  },
}

export default client