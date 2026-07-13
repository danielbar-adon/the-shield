import { Router } from "express"
import { createMedicalRecord, updateMedicalRecord, getDoctorMedicalRecords } from "src/controllers/listings.controller.js"
import { validateTokenMiddleware } from "src/middlewares/auth.middlewares.js"
import type { Request, Response } from "express"

const router = Router()
router.post('/', validateTokenMiddleware, createMedicalRecord)
router.patch('/:id', validateTokenMiddleware, updateMedicalRecord)
router.get('/', validateTokenMiddleware, getDoctorMedicalRecords)

export default router