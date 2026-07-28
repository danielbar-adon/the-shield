export class AppError extends Error {
    public status: string
    constructor(
        message: string,
        public readonly statusCode: number,
        public readonly isOperational: boolean = true
    ) {
        super(message)
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error'
        Error.captureStackTrace(this, this.constructor)
    }
}