import amqp from 'amqplib'

let connection: any
let channel: amqp.Channel
export const connectRabbitMQ = async (): Promise<void> => {
    try {
        const brokerUrl = 'amqp://message-broker:5672'
        console.log(`🔌 [Worker] Attempting to connect to RabbitMQ at: ${brokerUrl}...`)
        connection = await amqp.connect(brokerUrl)
        channel = await connection.createChannel()
        console.log('🏁 [Worker] Successfully connected to RabbitMQ and opened channel!')
    }
    catch(error) {
        console.error('❌ [Worker] Failed to connect to RabbitMQ:', error)
        throw error
    }
}
export const getRabbitChannel = (): amqp.Channel => {
    if(!channel) {
        throw new Error('RabbitMQ channel is not initialized!')
    }
    return channel
}