import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'
import { connectRabbitMQ } from './src/utils/rabbit.js'
import { startMedicalConsumer } from './src/utils/consumer.js'

const app = express()
const PORT = 3002
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Worker Service is running and ready for heavy medical tasks!' })
})
const startWorker = async () => {
    try {
        await connectRabbitMQ()
        await startMedicalConsumer()
        app.listen(PORT, () => {
            console.log(`⚙️ Worker Service listening on port ${PORT}`)
        })
    }
    catch(error) {
        console.error('💥 Worker failed to start due to infrastructure loss:', error);
        process.exit(1)
    }
}
await startWorker()
