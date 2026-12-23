import { Router } from "express"
import { rateLimit } from "express-rate-limit"
import { registerDoctor, loginDoctor, verifyToken } from "../controllers/auth.controller.js"

const router = Router()
const authCredentialsLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 10,
    message: {
        status: 'error',
        message: '🛡️ [DDoS Blocked] Too many authentication attempts from this IP! Try again in 1 minute.'
    },
    standardHeaders: true,
    legacyHeaders: false
})
router.post('/register', authCredentialsLimiter, registerDoctor)
router.post('/login', authCredentialsLimiter, loginDoctor)
router.post('/verify', verifyToken)

export default router