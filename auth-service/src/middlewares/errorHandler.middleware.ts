import type { Request, Response, NextFunction } from "express"
import { AppError } from "../utils/appError.js"
import { ZodError } from "zod"

export const globalErrorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if(err instanceof AppError) {
        return res.status(err.statusCode).json({
            status: err.statusCode >= 400 && err.statusCode < 500 ? 'fail' : 'error',
            message: err.message
        })
    }
    if(err instanceof ZodError) {
        return res.status(400).json({
            status: 'fail',
            error: 'Validation failed',
            details: err.issues.map((issue) => issue.message)
            
        })
    }
    console.error('NEXPECTED ERROR:', err)
    return res.status(500).json({
        status: 'error',
        message: 'Internal server error. Something went wrong on our shield!',
    })
}