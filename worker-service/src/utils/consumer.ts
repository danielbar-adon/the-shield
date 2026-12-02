import { getRabbitChannel } from "./rabbit.js";
import { db } from "../db/index.js";
import { eq } from "drizzle-orm";
import { pgTable, uuid, text } from "drizzle-orm/pg-core";
import { sendMedicalReportEmail } from "./email.js";
import { logger } from "./logger.js";
import { fetchMedicalScanFromS3 } from "./s3.js";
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
        const mainQueue = 'medical_records_queue'
        const dlxExchange = 'medical_records_dlx'
        const dlqQueue = 'medical_records_dlq'
        await channel.assertExchange(dlxExchange, 'direct', { durable: true })
        await channel.assertQueue(dlqQueue, { durable: true })
        await channel.bindQueue(dlqQueue, dlxExchange, 'dead_letter_routing_key')
        await channel.assertQueue(mainQueue, { 
            durable: true,
            arguments: {
                'x-dead-letter-exchange': dlxExchange,
                'x-dead-letter-routing-key': 'dead_letter_routing_key'
            }
        })
        logger.info(`📡 Worker setup completed. Listening in: ${mainQueue} | Poison Safe-Vault active in: ${dlqQueue}`)
        await channel.consume(mainQueue, async (message) => {
            if (!message) return
            try {
                const jsonText = message.content.toString()
                const recordObject = JSON.parse(jsonText)

                if (recordObject.fileUrl?.startsWith("s3://")) {
                    try {
                        const s3ScanData = await fetchMedicalScanFromS3(recordObject.fileUrl);
                        if (s3ScanData) {
                            recordObject.s3ScanPayload = JSON.parse(s3ScanData);
                        }
                    } catch (s3Error) {
                        logger.warn(`⚠️ [S3 Fallback] Could not fetch scan from S3 (running locally?): ${s3Error}`);
                    }
                }

                const enrichedJsonText = JSON.stringify(recordObject);
                logger.info(`📬 Pulled task for patient: ${recordObject.patientName}. Invoking native Python AI Engine...`);
                const aiReportGenerated: string = await new Promise((resolve, reject) => {
                    const scriptPath = path.join(process.cwd(), "ai_analyzer.py");
                    const pythonProcess = spawn("python3", [scriptPath, enrichedJsonText]);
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
                logger.error(`❌ [Consumer Error] Processing failed. Purgiing message from main queue to DLQ Vault: ${processingError}`)
                channel.nack(message, false, false);
            }
        }, { noAck: false })
    }
    catch (error) {
        logger.error(`💥 Fatal error initializing RabbitMQ listener: ${error}`)
        throw error;
    }
}
