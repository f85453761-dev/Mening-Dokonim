import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { handleOrderRequest, MAX_BODY } from './server/telegram.js'

// `npm run dev` paytida /api/order manzilini Vercel'dagidek ishlatish uchun plagin
function localApi(env) {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/order', async (req, res) => {
        let raw = ''
        if (req.method === 'POST') {
          for await (const chunk of req) {
            raw += chunk
            if (raw.length > MAX_BODY) break
          }
        }
        const { status, data } = await handleOrderRequest({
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
