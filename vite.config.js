import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { MAX_BODY } from './server/guard.js'
import { handleOrderRequest } from './server/telegram.js'
import { handleResetSend, handleResetVerify } from './server/reset.js'

// `npm run dev` paytida /api/... manzillarini Vercel'dagidek ishlatish uchun plagin
const ROUTES = {
  '/api/order': handleOrderRequest,
  '/api/reset-send': (req) => handleResetSend(req),
  '/api/reset-verify': handleResetVerify,
}

function localApi(env) {
  return {
    name: 'local-api',
    configureServer(server) {
      for (const [path, handle] of Object.entries(ROUTES)) {
        server.middlewares.use(path, async (req, res) => {
          let raw = ''
          if (req.method === 'POST') {
            for await (const chunk of req) {
              raw += chunk
              if (raw.length > MAX_BODY) break
            }
          }
          const { status, data } = await handle({
            method: req.method,
            origin: req.headers.origin,
            host: req.headers.host,
            ip: req.socket.remoteAddress,
            raw,
            env,
          })
          res.setHeader('Content-Type', 'application/json')
          res.statusCode = status
          res.end(JSON.stringify(data))
        })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' — VITE_ bilan boshlanmaydigan o'zgaruvchilarni ham o'qiydi (faqat serverda)
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  // `npm run preview` ham Vercel'dagi xavfsizlik sarlavhalari (CSP va boshqalar) bilan ishlaydi
  const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
  const securityHeaders = Object.fromEntries(
    vercel.headers.find((h) => h.source === '/(.*)').headers.map(({ key, value }) => [key, value])
  )
  return {
    plugins: [react(), localApi(env)],
    preview: { headers: securityHeaders },
  }
})
