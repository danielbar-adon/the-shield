import type { Request, Response } from "express";
import { db } from "../db/index.js"
import { listings } from "../db/schema.js"
import { eq } from "drizzle-orm"

export const createMedicalRecord = async (req: Request, res: Response) => {
    try {
        const activeDoctor = (req as any).user
        const { patientName, documentType, fileUrl } = req.body
        const [newRecord] = await db.insert(listings).values({
            patientName,
            documentType,
            fileUrl,
            status: "pending",
            doctorId: activeDoctor.id,
        }).returning();
        return res.status(201).json({
            message: "Medical record created securely in PostgreSQL via Drizzle!",
            record: newRecord
        })
    }
    catch (error: any) {
        console.error("🛑 LISTINGS INSERT ERROR:", error)
        return res.status(500).json({ error: error.message })
    }
}
export const updateMedicalRecord = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const { status } = req.body
        if (!status) {
            return res.status(400).json({ error: "Only 'status' field is allowed to be updated through this endpoint" });
        }
        const [updatedRecord] = await db
            .update(listings)
            .set({ 
                status, 
                updatedAt: new Date()
            }) 
            .where(eq(listings.id, id as string))
            .returning()
        if (!updatedRecord) {
            return res.status(404).json({ error: "Medical record not found" });
        }
        return res.status(200).json({
            message: "Medical record updated securely without any data loss!",
            record: updatedRecord
        })
    }
    catch (error: any) {
        return res.status(500).json({ error: error.message })
    }
}

