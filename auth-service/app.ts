import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRoutes from './src/routes/auth.routes.js'
import { globalErrorHandler } from './src/middlewares/errorHandler.middleware.js'

const app = express()
const PORT = 3000
const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173'
]
app.use(cors({
    origin: (origin, callback) => {
        if(!origin) return callback(null, true)
        if(allowedOrigins.includes(origin)) {
            return callback(null, true)
        }
        else {
            return callback(new Error('🛡️ [CORS Blocked] Unauthorized domain attempted to breach The Shield!'))
        }
    },
    credentials: true
}))
app.use(express.json())
app.use('/auth', authRoutes)
app.use(globalErrorHandler)
app.listen(PORT, () => {
    console.log(`🚀 The Shield is officially ALIVE on port 3000!`)
})