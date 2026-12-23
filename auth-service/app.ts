import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import client from 'prom-client'
import authRoutes from './src/routes/auth.routes.js'
import { globalErrorHandler } from './src/middlewares/errorHandler.middleware.js'
import { logger } from './src/utils/logger.js'

const app = express()
app.set('trust proxy', 1)
const PORT = process.env.AUTH_PORT
client.collectDefaultMetrics()
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Auth Service is running and healthy!' })
})
app.get('/metrics', async (req: Request, res: Response) => {
    res.set('Content-Type', client.register.contentType)
    res.send(await client.register.metrics())
})
app.use('/auth', authRoutes)
app.use(globalErrorHandler)
app.listen(PORT, () => {
    logger.info(`🚀 The Shield is officially ALIVE on port ${PORT}!`)
})