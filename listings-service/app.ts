import { log } from 'console'
import express from 'express'
import type { Request, Response } from 'express'

const app = express()
const PORT = 3001
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Listings Service is running and ready for medical records!' })
})
app.listen(PORT, () => {
    console.log(`📋 Listings Service listening on port ${PORT}`)
})