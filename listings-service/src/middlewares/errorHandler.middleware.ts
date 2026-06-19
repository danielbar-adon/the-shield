import type { Request, Response, NextFunction } from "express"
import { AppError } from "src/utils/appError.js"

export const globalErrorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction 
) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
          status: err.statusCode >= 400 && err.statusCode < 500 ? 'fail' : 'error',
          message: err.message,
        });
      }
    console.error('UNEXPECTED LISTINGS ERROR:', err)
    return res.status(500).json({
    status: 'error',
    message: 'Internal server error. Something went wrong inside the medical records archive!',
  })
}