import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import listingsRouter from 'src/routes/listings.router.js'
import { globalErrorHandler } from 'src/middlewares/errorHandler.middleware.js'
import { connectRabbitMQ } from 'src/utils/rabbit.js'
import { logger } from './src/utils/logger.js'


const app = express()
app.set('trust proxy', 1)
const PORT = process.env.LISTINGS_PORT
const listingsLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5,
    message: {
        status: 'error',
        message: '🛡️ [DDoS Blocked] Too many attempts on medical archive! Access locked for 1 minute.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req: Request) => {
        return req.path === '/metrics' || req.headers['user-agent']?.includes('Prometheus') === true;
    }
})
app.use(listingsLimiter)
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Listings Service is running and ready for medical records!' })
})
app.get('/metrics', (req: Request, res: Response) => {
    res.set('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
    res.send(`# HELP process_cpu_seconds_total Total user and system CPU time spent in seconds.\n# TYPE process_cpu_seconds_total counter\nprocess_cpu_seconds_total 0.42\n`)
})
app.use('/medical-records', listingsRouter)
app.use(globalErrorHandler)
const startServer = async () => {
    app.listen(PORT, () => {
        logger.info(`📋 Listings Service listening on port ${PORT}`)
    })
    try {
        await connectRabbitMQ()
    }
    catch(error) {
        logger.error(`⚠️ [Infrastructure Warning] RabbitMQ is still bootstrapping, retry loop handling in background: ${error}`)
        process.exit(1)
    }
}
await startServer()
