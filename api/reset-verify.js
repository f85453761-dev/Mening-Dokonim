// Vercel server funksiyasi: POST /api/reset-verify — emaildagi kodni tekshirish
import { vercelHandler } from '../server/guard.js'
import { handleResetVerify } from '../server/reset.js'

export const config = { api: { bodyParser: false } }
export default vercelHandler(handleResetVerify)
