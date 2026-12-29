// Vercel server funksiyasi: POST /api/reset-send — parolni tiklash kodini emailga yuborish
import { vercelHandler } from '../server/guard.js'
import { handleResetSend } from '../server/reset.js'

export const config = { api: { bodyParser: false } }
export default vercelHandler((req) => handleResetSend(req))
