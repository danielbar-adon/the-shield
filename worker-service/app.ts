import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import { connectRabbitMQ } from './src/utils/rabbit.js'
import { startMedicalConsumer } from './src/utils/consumer.js'
import { logger } from './src/utils/logger.js'

const app = express()
const PORT = process.env.WORKER_PORT
app.use(express.json())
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
