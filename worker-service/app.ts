import 'dotenv/config'
import express from 'express'
import type { Request, Response } from 'express'

const app = express()
const PORT = 3002
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Worker Service is running and ready for heavy medical tasks!' })
})
app.listen(PORT, () => {
    console.log(`⚙️ Worker Service listening on port ${PORT}`)
})