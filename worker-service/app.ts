import express from 'express'
import type { Request, Response } from 'express'

const app = express()
const PORT = 3002
app.use(express.json())
app.get('/heavy-task', (req: Request, res: Response) => {
    console.log("⚠️ Starting heavy medical data calculation...")
    let count = 0;
    for (let i = 0; i < 5000000000; i++) {
        count++;
    }
    
    res.json({ message: "Calculation finished!", count });
})
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Worker Service is running and ready for heavy medical tasks!' })
})
app.listen(PORT, () => {
    console.log(`⚙️ Worker Service listening on port ${PORT}`)
})