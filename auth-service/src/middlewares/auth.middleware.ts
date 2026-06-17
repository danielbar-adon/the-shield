import type { Request, Response, NextFunction } from "express"
import jwt from 'jsonwebtoken'

const JWT_SECRET = 'SuperSecretHospitalKey2026'
export const jwtMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization
    if(!authHeader || !authHeader.startsWith('Bearer')) {
        return res.status(401).json({ error: 'Access denied. No token provided.' })
    }
    const token = authHeader.split(' ')[1]
    if (!token) {
        return res.status(401).json({ error: 'Access denied. Token is malformed.' })
    }
    try {
        (req as any).user = jwt.verify(token, JWT_SECRET)
        return next()
    }
    catch(error) {
        return res.status(401).json({ error: 'Invalid or expired token.' })
    }
}