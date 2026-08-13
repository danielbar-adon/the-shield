import 'dotenv/config'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import authRoutes from './src/routes/auth.routes.js'
import { globalErrorHandler } from './src/middlewares/errorHandler.middleware.js'
import { logger } from './src/utils/logger.js'


const app = express()
app.set('trust proxy', 1)
const PORT = process.env.AUTH_PORT
const authLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5,
    message: {
        status: 'error',
        message: '🛡️ [DDoS Blocked] Too many attempts from this IP! The Shield is locking you out for 1 minute.'
    },
    standardHeaders: true,
    legacyHeaders: false,
})
app.use(authLimiter)
app.use(express.json())
app.use('/auth', authRoutes)
app.use(globalErrorHandler)
app.listen(PORT, () => {
    logger.info(`🚀 The Shield is officially ALIVE on port ${PORT}!`)
})