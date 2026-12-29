import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { sendOrderToTelegram } from './server/telegram.js'

// `npm run dev` paytida /api/order manzilini Vercel'dagidek ishlatish uchun plagin
function localApi(env) {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/order', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end(JSON.stringify({ ok: false, error: 'Faqat POST' }))
        }
        let raw = ''
        for await (const chunk of req) raw += chunk
        try {
          const { status, data } = await sendOrderToTelegram(JSON.parse(raw || '{}'), env)
          res.statusCode = status
          res.end(JSON.stringify(data))
        } catch (err) {
          res.statusCode = 500
          res.end(JSON.stringify({ ok: false, error: err.message }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' — VITE_ bilan boshlanmaydigan o'zgaruvchilarni ham o'qiydi (faqat serverda)
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  return {
    plugins: [react(), localApi(env)],
  }
})
