import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core"
export const listings = pgTable('the_shield_listings', {
    id: uuid('id').defaultRandom().primaryKey(),
    patientName: text('patient_name').notNull(),
    documentType: text('document_type').notNull(),
    fileUrl: text('file_url').notNull(),
    status: text('status').default('pending').notNull(),
    doctorId: uuid('doctor_id').notNull(),
    aiResult: text('ai_result'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
})