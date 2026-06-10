import express from 'express'
import type { Request, Response } from 'express'
import { validateTokenMiddleware } from './middlewares/auth.middleware.js'

const app = express()
const PORT = 3001
app.use(express.json())
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Listings Service is running and ready for medical records!' })
})
app.post('/medical-records', validateTokenMiddleware, (req: Request, res: Response) => {
    const activeDoctor = (req as any).user;
    res.status(201).json({
        message: 'Medical record created securely!',
        doctorInfo: { id: activeDoctor.id, email: activeDoctor.email },
        record: req.body
    })
})
app.listen(PORT, () => {
    console.log(`📋 Listings Service listening on port ${PORT}`)
})