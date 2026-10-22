import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import client from 'prom-client'
import { connectRabbitMQ } from './src/utils/rabbit.js'
import { startMedicalConsumer } from './src/utils/consumer.js'
import { logger } from './src/utils/logger.js'

const app = express()
const PORT = process.env.WORKER_PORT
client.collectDefaultMetrics()
app.use(express.json())
app.get('/metrics', async (req: Request, res: Response) => {
    res.set('Content-Type', client.register.contentType)
    res.send(await client.register.metrics())
})
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Worker Service is running and ready for heavy medical tasks!' })
})
const startWorker = async () => {
    try {
        await connectRabbitMQ()
        await startMedicalConsumer()
        app.listen(PORT, () => {
            logger.info(`⚙️ Worker Service listening on port ${PORT}`)
        })
    }
    catch(error) {
        logger.error(`💥 Worker failed to start due to infrastructure loss: ${error}`)
        process.exit(1)
    }
}
await startWorker()
