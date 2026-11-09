import winston from 'winston'

const logFormat = winston.format.combine(
    winston.format.errors({ stack: true }), 
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, stack }) => {
        const logContent = stack ? stack : message;
        return `[${timestamp}] [WORKER] [${level.toUpperCase()}]: ${logContent}`
    })
)

export const logger = winston.createLogger({
    level: 'info',
    format: logFormat,
    transports: [
        new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/combined.log' }),
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                logFormat
            )
        })
    ]
})
