import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { logger } from "./logger.js";

const s3Client = new S3Client({
    region: "eu-central-1",
})
export const fetchMedicalScanFromS3 = async (s3Uri: string): Promise<string | null> => {
    if (!s3Uri || !s3Uri.startsWith("s3://")) {
        return null;
    }
    const withoutPrefix = s3Uri.replace("s3://", "");
    const slashIndex = withoutPrefix.indexOf("/")
    if (slashIndex === -1) {
        return null;
    }
    const bucketName = withoutPrefix.slice(0, slashIndex);
    const objectKey = withoutPrefix.slice(slashIndex + 1);
    const response = await s3Client.send(
        new GetObjectCommand({
            Bucket: bucketName,
            Key: objectKey,
        })
    )
    const fileContent = await response.Body?.transformToString()
    logger.info(`☁️ [S3 Storage] Fetched medical scan from AWS S3: ${s3Uri}`);
    return fileContent || null
}
