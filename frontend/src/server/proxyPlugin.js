/**
 * Vite plugin: ngrok proxy middleware
 *
 * Solves the CORS problem by routing all API requests through
 * the Vite dev server. The browser only talks to localhost:5173,
 * so there are zero cross-origin issues.
 *
 * Routes:
 *   POST /proxy/set-target  → sets the ngrok backend URL
 *   GET  /proxy/health      → proxied to ngrokURL/health
 *   POST /proxy/predict     → proxied to ngrokURL/predict
 */
import https from 'node:https'
import http from 'node:http'
import { URL } from 'node:url'

export function createProxyMiddleware() {
  let targetUrl = ''

  return {
    name: 'ngrok-proxy',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // ─── Set the backend target URL ───
        if (req.url === '/proxy/set-target' && req.method === 'POST') {
          let body = ''
          req.on('data', (chunk) => (body += chunk))
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body)
              targetUrl = (parsed.url || '').trim().replace(/\/+$/, '')
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, target: targetUrl }))
            } catch {
              res.statusCode = 400
              res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }))
            }
          })
          return
        }

        // ─── Proxy any /proxy/* request to the ngrok backend ───
        if (req.url?.startsWith('/proxy/') && req.url !== '/proxy/set-target') {
          if (!targetUrl) {
            res.statusCode = 503
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'No backend URL set. Call /proxy/set-target first.' }))
            return
          }

          // Strip /proxy prefix to get the actual backend path
          const backendPath = req.url.replace('/proxy', '')
          const proxyUrl = targetUrl + backendPath

          let parsedUrl
          try {
            parsedUrl = new URL(proxyUrl)
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Invalid proxy URL' }))
            return
          }

          const lib = parsedUrl.protocol === 'https:' ? https : http

          // Build headers — forward originals but fix host and add ngrok bypass
          const proxyHeaders = { ...req.headers }
          proxyHeaders.host = parsedUrl.host
          proxyHeaders['ngrok-skip-browser-warning'] = '69420'
          // Remove origin/referer to avoid confusing the backend
          delete proxyHeaders.origin
          delete proxyHeaders.referer

          const proxyReq = lib.request(
            proxyUrl,
            {
              method: req.method,
              headers: proxyHeaders,
            },
            (proxyRes) => {
              // Forward status and headers back to the browser
              res.writeHead(proxyRes.statusCode, proxyRes.headers)
              proxyRes.pipe(res)
            }
          )

          proxyReq.on('error', (err) => {
            console.error('[proxy error]', err.message)
            res.statusCode = 502
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                status: 'error',
                message: `Proxy error: ${err.message}. Is Colab still running?`,
              })
            )
          })

          // Pipe the request body (important for POST /predict with file upload)
          req.pipe(proxyReq)
          return
        }

        next()
      })
    },
  }
}
