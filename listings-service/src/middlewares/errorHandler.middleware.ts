import type { Request, Response, NextFunction } from "express"
import { ZodError } from "zod"
import { AppError } from "src/utils/appError.js"
import { logger } from "src/utils/logger.js"

export const globalErrorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction 
) => {
   if (err instanceof ZodError) {
    const details = err.issues.map((issue) => issue.message)
    logger.warn(`[Validation Failed] 400 - Issues: ${details.join(', ')}`)
    
    return res.status(400).json({
        status: 'fail',
        error: 'Validation failed',
        details: details
    })
}
    if (err instanceof AppError) {
      logger.warn(`[Operational Error] ${err.statusCode} - ${err.message}`)
        return res.status(err.statusCode).json({
          status: err.status,
          message: err.message,
        })
      }
      logger.error(`[CRITICAL SYSTEM ERROR] ${err.stack || err.message}`)
    return res.status(500).json({
    status: 'error',
    message: 'Internal server error. Something went wrong inside the medical records archive!',
  })
}