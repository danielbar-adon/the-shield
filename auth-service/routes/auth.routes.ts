import { Router } from "express"
import { registerDoctor, loginDoctor } from "../controllers/auth.controller.js"
import { jwtMiddleware } from "../middlewares/auth.middleware.js"

const router = Router()
router.post('/register', registerDoctor)
router.post('/login', loginDoctor)
router.get('/health', jwtMiddleware, (req, res) => {
    res.json({ status: 'Auth Service is running securely!' });
})
export default router