import { getRabbitChannel } from "./rabbit.js"
import { db } from "../db/index.js"
import { eq } from "drizzle-orm"
import { pgTable, uuid, text } from "drizzle-orm/pg-core"

const listingsTable = pgTable('the_shield_listings', {
    id: uuid('id').primaryKey(),
    status: text('status').notNull()
})
export const startMedicalConsumer = async (): Promise<void> => {
    try {
        const channel = getRabbitChannel()
        const queueName = 'medical_records_queue'
        await channel.assertQueue(queueName, { durable: true })
        console.log(`📡 [Consumer] Worker is actively listening and waiting for tasks in queue: ${queueName}`) 
        await channel.consume(queueName, async (message) => {
            if(!message) return
            try {
                const jsonText = message.content.toString()
                const recordObject = JSON.parse(jsonText)
                console.log(`\n📬 [Consumer] Pulled task for patient: ${recordObject.patientName}. Starting processing...`)
                console.log('🧠 [AI-Engine] Analyzing brain scan slices for anomalies... Please wait.')
                await new Promise((resolve) => setTimeout(resolve, 3000))
                await db.update(listingsTable)
                    .set({ status: 'success' })
                    .where(eq(listingsTable.id, recordObject.id))
                    console.log('🔥 ==========================================');
                console.log('✅ [Consumer] MRI PROCESS COMPLETED SUCCESSFULLY!');
                console.log(`👤 Patient: ${recordObject.patientName}`);
                console.log(`🆔 Record UUID updated in Postgres: ${recordObject.id}`);
                console.log('💾 Database status changed: pending ──► success');
                console.log('========================================== \n')
                channel.ack(message)
            }
            catch(processingError) {
                console.error('❌ [Consumer Error] Failed to process message content:', processingError)
                channel.nack(message, false, true)
            }
        }, { noAck: false })
    }
    catch(error) {
        console.error('💥 [Consumer] Fatal error initializing RabbitMQ listener:', error)
        throw error
    }
}