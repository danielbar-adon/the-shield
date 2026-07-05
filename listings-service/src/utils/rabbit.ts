import amqp from 'amqplib'

let connection: any
let channel: amqp.Channel
export const connectRabbitMQ = async (): Promise<void> => { 
    try {
        const brokerUrl = 'amqp://message-broker:5672'
        console.log(`🔌 Attempting to connect to RabbitMQ at: ${brokerUrl}...`)
        connection = await amqp.connect(brokerUrl)
        channel = await connection.createChannel()
        console.log('🏁 Successfully connected to RabbitMQ and opened channel!')
    }
    catch(error) {
        console.error('❌ Failed to connect to RabbitMQ:', error);
        throw error
    }
}
export const getRabbitChannel = (): amqp.Channel => {
    if (!channel) {
        throw new Error('RabbitMQ channel is not initialized! Call connectRabbitMQ first.')  
    }
    return channel
}