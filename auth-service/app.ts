import express from 'express'
import type { Request, Response } from 'express'
import { registerDoctor, loginDoctor } from './controllers/auth.controller.js'

const app = express()
const PORT = 3000
app.use(express.json())
app.post('/register', registerDoctor)
app.post('/login', loginDoctor)
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Auth Service is running securely!' })
});

app.listen(PORT, () => {
    console.log(`🚀 The Shield is officially ALIVE on port 3000!`)
})