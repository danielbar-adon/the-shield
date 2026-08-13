import amqp from 'amqplib'
import { logger } from './logger.js'

let connection: any
let channel: amqp.Channel
export const connectRabbitMQ = async (): Promise<void> => {
    try {
        const brokerUrl = process.env.RABBITMQ_URL as string
        logger.info(`🔌 [Worker] Attempting to connect to RabbitMQ at: ${brokerUrl}...`)
        connection = await amqp.connect(brokerUrl)
        channel = await connection.createChannel()
        logger.info('🏁 [Worker] Successfully connected to RabbitMQ and opened channel!')
    }
    catch(error) {
        logger.error(`❌ [Worker] Failed to connect to RabbitMQ: ${error}`)
        throw error
    }
}
export const getRabbitChannel = (): amqp.Channel => {
    if(!channel) {
        throw new Error('RabbitMQ channel is not initialized!')
    }
    return channel
}