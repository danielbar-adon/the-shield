import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { logger } from "./logger.js"

const s3Client = new S3Client({
    region: "eu-central-1",
})
const BUCKET_NAME = "dba-the-shield-project-mri-storage-bucket"
export const uploadMedicalScanToS3 = async (
    patientName: string,
    documentType: string,
    originalFileUrl: string
): Promise<string> => {
    const safePatientName = patientName.replace(/[^a-zA-Z0-9_-]/g, "_")
    const objectKey = `uploads/${safePatientName}-${Date.now()}.json`
    const scanPayload = JSON.stringify({
        patientName,
        documentType,
        originalFileUrl,
        uploadedAt: new Date().toISOString(),
    })
    await s3Client.send(
        new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: objectKey,
            Body: scanPayload,
            ContentType: "application/json",
        })
    )
    const s3Uri = `s3://${BUCKET_NAME}/${objectKey}`
    logger.info(`☁️ [S3 Storage] Uploaded medical scan to AWS S3: ${s3Uri}`)
    return s3Uri
}
