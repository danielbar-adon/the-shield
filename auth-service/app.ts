import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import client from 'prom-client'
import authRoutes from './src/routes/auth.routes.js'
import { globalErrorHandler } from './src/middlewares/errorHandler.middleware.js'
import { logger } from './src/utils/logger.js'
import { pool } from './src/db/index.js'

const app = express()
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1))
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
const initDatabase = async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS the_shield_users (
            id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
            email text NOT NULL UNIQUE,
            password text NOT NULL,
            name text,
            created_at timestamp NOT NULL DEFAULT now(),
            updated_at timestamp NOT NULL DEFAULT now()
        );
    `)
    logger.info('✅ [Database] Table the_shield_users verified/created successfully.')
}

const startServer = async () => {
    try {
        await initDatabase()
        app.listen(PORT, () => {
            logger.info(`🚀 The Shield is officially ALIVE on port ${PORT}!`)
        })
    } catch (error) {
        logger.error(`❌ [Database Error] Failed to initialize users table: ${error}`)
        process.exit(1)
    }
}
await startServer()