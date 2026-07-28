import type { Request, Response, NextFunction } from "express"
import { AppError } from "../utils/appError.js"
import { ZodError } from "zod"
import { logger } from "../utils/logger.js"

export const globalErrorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if(err instanceof AppError) {
        logger.warn(`[Operational Error] ${err.statusCode} - ${err.message}`)
        return res.status(err.statusCode).json({
            status: err.status,
            message: err.message
        })
    }
    if(err instanceof ZodError) {
        const details = err.issues.map((issue) => issue.message)
        logger.warn(`[Validation Failed] 400 - Issues: ${details.join(', ')}`)
        return res.status(400).json({
            status: 'fail',
            error: 'Validation failed',
            details: details
            
        })
    }
    logger.error(`[CRITICAL SYSTEM ERROR] ${err.stack || err.message}`)
    return res.status(500).json({
        status: 'error',
        message: 'Internal server error. Something went wrong on our shield!',
    })
}