import { Router } from "express"
import { registerDoctor, loginDoctor, verifyToken } from "../controllers/auth.controller.js"
import type { Request, Response } from "express"

const router = Router()
router.post('/register', registerDoctor)
router.post('/login', loginDoctor)
router.post('/verify', verifyToken)
router.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'Auth Service is running securely!' });
})

export default router