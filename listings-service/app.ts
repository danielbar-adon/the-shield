import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import { validateTokenMiddleware } from './src/middlewares/auth.middlewares.js'
import { createMedicalRecord, updateMedicalRecord } from './src/controllers/listings.controller.js'
import { globalErrorHandler } from 'src/middlewares/errorHandler.middleware.js'
import { connectRabbitMQ } from 'src/utils/rabbit.js'

const app = express()
const PORT = 3001
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Listings Service is running and ready for medical records!' })
})
app.post('/medical-records', validateTokenMiddleware, createMedicalRecord)
app.put('/medical-records/:id', validateTokenMiddleware, updateMedicalRecord)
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
