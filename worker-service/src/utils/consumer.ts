import { getRabbitChannel } from "./rabbit.js";
import { db } from "../db/index.js";
import { eq } from "drizzle-orm";
import { pgTable, uuid, text } from "drizzle-orm/pg-core";
import { sendMedicalReportEmail } from "./email.js";
import { logger } from "./logger.js";
import { spawn } from "child_process";
import path from "path";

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
            if (!message) return
            try {
                const jsonText = message.content.toString()
                const recordObject = JSON.parse(jsonText)
                logger.info(`📬 Pulled task for patient: ${recordObject.patientName}. Invoking native Python AI Engine...`);
                const aiReportGenerated: string = await new Promise((resolve, reject) => {
                    const scriptPath = path.join(process.cwd(), "ai_analyzer.py");
                    const pythonProcess = spawn("python3", [scriptPath, jsonText]);
                    let pythonResponseData = ""
                    let pythonErrorData = ""
                    pythonProcess.stdout.on("data", (data) => {
                        pythonResponseData += data.toString();
                    })
                    pythonProcess.stderr.on("data", (data) => {
                        pythonErrorData += data.toString();
                    })
                    pythonProcess.on("close", (code) => {
                        if (code !== 0) {
                            logger.error(`❌ Python AI Process failed with exit code ${code}. Error: ${pythonErrorData}`);
                            return reject(new Error(`AI Engine runtime error: ${pythonErrorData}`))
                        }
                        try {
                            const parsedData = JSON.parse(pythonResponseData.trim())
                            if (parsedData.status === "success") {
                                resolve(parsedData.aiResult)
                            } else {
                                reject(new Error(parsedData.message || "Unknown AI internal error"))
                            }
                        } catch (parseErr) {
                            reject(new Error(`Failed to parse Python stdout response to JSON: ${parseErr}`))
                        }
                    })
                })
                await db.update(listingsTable)
                    .set({
                        status: 'success',
                        aiResult: aiReportGenerated
                    })
                    .where(eq(listingsTable.id, recordObject.id))
                const targetDoctorEmail = "doctor.dan2027@shield.com"
                await sendMedicalReportEmail(targetDoctorEmail, recordObject.patientName, aiReportGenerated);
                logger.info(`✅ MRI PROCESS COMPLETED SUCCESSFULLY VIA PYTHON AI! | Patient: ${recordObject.patientName} | Record UUID updated in Postgres: ${recordObject.id} | Database status changed: pending ──► success`)
                channel.ack(message)
            }
            catch (processingError) {
                logger.error(`❌ [Consumer Error] Failed to process message content: ${processingError}`)
                channel.nack(message, false, true);
            }
        }, { noAck: false })
    }
    catch (error) {
        logger.error(`💥 Fatal error initializing RabbitMQ listener: ${error}`)
        throw error;
    }
}
