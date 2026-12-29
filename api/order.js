// Vercel server funksiyasi: POST /api/order
// Token Vercel sozlamalarida (Environment Variables) saqlanadi va brauzerga chiqmaydi.
// Barcha tekshiruvlar server/telegram.js va server/guard.js ichida.
import { vercelHandler } from '../server/guard.js'
import { handleOrderRequest } from '../server/telegram.js'

// Vercel'ning o'z JSON parserini o'chirib, so'rovni o'zimiz o'qiymiz — hajmini cheklash uchun
export const config = { api: { bodyParser: false } }
export default vercelHandler(handleOrderRequest)
