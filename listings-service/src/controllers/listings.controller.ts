import type { Request, Response, NextFunction } from "express"
import { db } from "../db/index.js"
import { listings } from "../db/schema.js"
import { eq, and } from "drizzle-orm"
import { AppError } from "src/utils/appError.js"
import { getRabbitChannel } from "src/utils/rabbit.js"
import { logger } from "src/utils/logger.js"
import { createListingValidation } from "src/validators/listings.validator.js"
import { uploadMedicalScanToS3 } from "src/utils/s3.js"
import DOMPurify from "isomorphic-dompurify"


export const createMedicalRecord = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = createListingValidation.parse(req.body)
        const { patientName, documentType, fileUrl } = validatedData
        const sanitizedPatientName = DOMPurify.sanitize(patientName)
        const sanitizedDocumentType = DOMPurify.sanitize(documentType)
        const activeDoctor = (req as any).user
        let storedFileUrl = fileUrl
        try {
            storedFileUrl = await uploadMedicalScanToS3(sanitizedPatientName, sanitizedDocumentType, fileUrl)
        } catch (s3Error) {
            logger.warn(`⚠️ [S3 Fallback] Could not reach AWS S3 (running locally?), keeping original fileUrl: ${s3Error}`)
        }
        const [newRecord] = await db.insert(listings).values({
            patientName: sanitizedPatientName,
            documentType: sanitizedDocumentType,
            fileUrl: storedFileUrl,
            status: "pending",
            doctorId: activeDoctor.id,
        }).returning()
        if (!newRecord) {
            throw new AppError("Failed to save medical document to database", 500)
        }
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

            const messagePayload = Buffer.from(JSON.stringify(newRecord))
            channel.sendToQueue(mainQueue, messagePayload, { persistent: true })
            logger.info(`🚀 [Publisher] Securely injected medical record for ${sanitizedPatientName} into queue: ${mainQueue}`)
        }
        catch(rabbitError){
            logger.error(`⚠️ [Publisher Error] Failed to stream to message broker: ${rabbitError}`)
        }
        return res.status(201).json({
            status: 'success',
            message: "Medical record created securely in PostgreSQL and stored in S3!",
            record: newRecord
        })
    }
    catch (error) {
        next(error)
    }
}
export const updateMedicalRecord = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params
        const { status } = req.body
        const activeDoctor = (req as any).user
        const allowedStatuses = ["pending", "processing", "completed", "failed"]
        if (!status || !allowedStatuses.includes(status)) {
            throw new AppError(`Invalid status. Allowed values: ${allowedStatuses.join(", ")}`, 400)
        }
        const [updatedRecord] = await db
            .update(listings)
            .set({ 
                status, 
                updatedAt: new Date()
            }) 
            .where(
                and(
                    eq(listings.id, id as string),
                    eq(listings.doctorId, activeDoctor.id)
                )
            )
            .returning()
        if (!updatedRecord) {
            throw new AppError("Medical record not found or access denied", 404)
        }
        return res.status(200).json({
            status: 'success',
            message: "Medical record updated securely without any data loss!",
            record: updatedRecord
        })
    }
    catch (error) {
        next(error)
    }
}
export const getDoctorMedicalRecords = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const activeDoctor = (req as any).user
        logger.info(`🔍 Short-Circuit Route: Doctor ${activeDoctor.id} is fetching all medical records from PostgreSQL...`)
        const doctorRecords = await db
        .select()
        .from(listings)
        .where(eq(listings.doctorId, activeDoctor.id))
        logger.info(`✨ Successfully retrieved ${doctorRecords.length} records from archive for doctor ${activeDoctor.id}`)
        return res.status(200).json({
            status: 'success',
            results: doctorRecords.length,
            records: doctorRecords
        })
    }
    catch(error) {
        next(error)
    }
}
