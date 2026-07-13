import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import { validateTokenMiddleware } from './src/middlewares/auth.middlewares.js'
import listingsRouter from 'src/routes/listings.router.js'
import { globalErrorHandler } from 'src/middlewares/errorHandler.middleware.js'
import { connectRabbitMQ } from 'src/utils/rabbit.js'

const app = express()
const PORT = 3001
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Listings Service is running and ready for medical records!' })
})
app.use('/medical-records', listingsRouter)
app.use(globalErrorHandler)
const startServer = async () => {
    try {
        await connectRabbitMQ()
        app.listen(PORT, () => {
            console.log(`📋 Listings Service listening on port ${PORT}`)
        })
    }
    catch(error) {
        console.error('💥 Server failed to start due to infrastructure loss:', error);
        process.exit(1)
    }
}
await startServer()
