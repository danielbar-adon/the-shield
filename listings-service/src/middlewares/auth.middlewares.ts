import type { Request, Response, NextFunction } from "express"
import axios from 'axios'

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3000'
export const validateTokenMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization
    if(!authHeader || !authHeader.startsWith('Bearer')) {
        return res.status(401).json({ error: 'Access denied. No token provided.' })
    }
    const token = authHeader.split(' ')[1]
    if(!token) {
        return res.status(401).json({ error: 'Access denied. Token is malformed.' })
    }
    try {
        const response = await axios.post(`${AUTH_SERVICE_URL}/api/auth/verify`, { token })
        if(response.data && response.data.valid) {
            (req as any).user = response.data.user
            return next()
        }
        return res.status(401).json({ error: 'Access denied. Invalid token.' })
    }
    catch(error: any) {
        return res.status(401).json({ 
            error: 'Authentication failed', 
            message: error.response?.data?.error || 'Unable to contact authentication service' 
        })
    }
}