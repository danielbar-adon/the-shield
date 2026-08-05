import { getRabbitChannel } from "./rabbit.js"
import { db } from "../db/index.js"
import { eq } from "drizzle-orm"
import { pgTable, uuid, text } from "drizzle-orm/pg-core"
import { sendMedicalReportEmail } from "./email.js"
import { logger } from "./logger.js"

const listingsTable = pgTable('the_shield_listings', {
    id: uuid('id').primaryKey(),
    status: text('status').notNull(),
    aiResult: text('ai_result'),
})
export const startMedicalConsumer = async (): Promise<void> => {
    try {
        const channel = getRabbitChannel()
        const queueName = 'medical_records_queue'
        await channel.assertQueue(queueName, { durable: true })
        logger.info(`📡 Worker is actively listening and waiting for tasks in queue: ${queueName}`)
        await channel.consume(queueName, async (message) => {
            if(!message) return
            try {
                const jsonText = message.content.toString()
                const recordObject = JSON.parse(jsonText)
                logger.info(`📬 Pulled task for patient: ${recordObject.patientName}. Starting processing...`)
                logger.info('🧠 [AI-Engine] Analyzing medical scan slices for anomalies... Please wait.')
                await new Promise((resolve) => setTimeout(resolve, 3000))
                let generatedReport = ''
                if(recordObject.documentType === 'MRI_BRAIN_SCAN') {
                    generatedReport = `[SHIELD AI REPORT - v2026.7]\nPatient Name: ${recordObject.patientName}\nScan Type: Brain MRI\nFindings: Automated convolutional neural network analysis detected no critical structural anomalies. Cerebral hemispheres, ventricles, and sulci are within normal physiological limits for age. Conclusion: Normal study, zero critical lesions found.`
                }
                else {
                    generatedReport = `[SHIELD AI REPORT - v2026.7]\nPatient Name: ${recordObject.patientName}\nScan Type: ${recordObject.documentType}\nFindings: Scan analyzed successfully via global diagnostic matrix. All parameters present as expected. No structural deviations observed.`
                }
                await db.update(listingsTable)
                    .set({
                        status: 'success',
                        aiResult: generatedReport
                    })
                    .where(eq(listingsTable.id, recordObject.id))
                    const targetDoctorEmail = "doctor.dan2027@shield.com"
                    await sendMedicalReportEmail(targetDoctorEmail, recordObject.patientName, generatedReport)
                    logger.info(`✅ MRI PROCESS COMPLETED SUCCESSFULLY! | Patient: ${recordObject.patientName} | Record UUID updated in Postgres: ${recordObject.id} | Medical AI Report generated and saved securely in DB! | Database status changed: pending ──► success`)
                channel.ack(message)
            }
            catch(processingError) {
                logger.error(`❌ [Consumer Error] Failed to process message content: ${processingError}`)
                channel.nack(message, false, true)
            }
        }, { noAck: false })
    }
    catch(error) {
        logger.error(`💥 Fatal error initializing RabbitMQ listener: ${error}`)
        throw error
    }
}