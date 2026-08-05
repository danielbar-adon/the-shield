import { z } from 'zod'

export const createListingValidation = z.object({
    patientName: z.string()
    .min(2, "Patient name must be at least 2 characters long")
    .max(50, "Patient name cannot exceed 50 characters"),
documentType: z.string()
    .min(2, "Document type must be valid"),
fileUrl: z.string()
    .regex(/^https?:\/\/.+/, { message: "Invalid medical file URL format" })
})