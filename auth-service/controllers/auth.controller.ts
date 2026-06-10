import type { Request, Response } from 'express'
import Datastore from '@seald-io/nedb'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { registerValidation, loginValidation } from '../validators/auth.validator.js'
import { ZodError } from 'zod'

const db = new (Datastore as any)({ filename: './users.db', autoload: true });
const JWT_SECRET = 'SuperSecretHospitalKey2026'
export const registerDoctor = async (req: Request, res: Response) => {
    try {
        const validatedData = registerValidation.parse(req.body)
        const { email, password } = validatedData
        db.findOne({ email }, async (err: any, existingDoctor: any) => {
            if (err) {
                return res.status(500).json({ error: 'Database error during registration check' })
            }
            if (existingDoctor) {
                return res.status(409).json({ error: 'Email is already registered. Please go to Login.' })
            }
            const saltRounds = 10
            const hashedPassword = await bcrypt.hash(password, saltRounds)
            const newDoctor = { email, password: hashedPassword }
            db.insert(newDoctor, (insertErr: any, doc: any) => {
                if (insertErr) {
                    return res.status(500).json({ error: 'Failed to register doctor' })
                }
                return res.status(201).json({ 
                    message: 'Doctor registered securely!', 
                    doctor: { id: doc._id, email: doc.email } 
                })
            })
        })
    }
    catch (error) {
        if(error instanceof ZodError) {
            return res.status(400).json({
                error: 'Validation failed',
                details: error.issues.map((issue: any) => issue.message)
            })
        }
        return res.status(500).json({ error: 'Internal server error during registration' })
    }
};

export const loginDoctor = async (req: Request, res: Response) => {
    try {
        const validatedData = loginValidation.parse(req.body)
        const { email, password } = validatedData
        db.findOne({ email }, async (err: any, doctor: any) => {
            if (err || !doctor) {
                return res.status(401).json({ error: 'Invalid email or password' })
            }
            const isPasswordValid = await bcrypt.compare(password, doctor.password)
            if (!isPasswordValid) {
                return res.status(401).json({ error: 'Invalid email or password' })
            }
            const token = jwt.sign(
                { id: doctor._id, email: doctor.email, role: 'doctor' },
                JWT_SECRET,
                { expiresIn: '1h' }
            );
            return res.status(200).json({
                message: 'Logged in successfully!',
                token
            })
        })
    }
    catch (error) {
        if(error instanceof ZodError) {
            return res.status(400).json({
                error: 'Validation failed',
                details: error.issues.map((issue: any) => issue.message)
            })
        }
        return res.status(500).json({ error: 'Internal server error during login' })
    }
}
export const verifyToken = async (req: Request, res: Response) => {
    try {
        const { token } = req.body
        if(!token) {
            return res.status(400).json({ valid: false, error: 'Token is required for verification' })
        }
        const decoded = jwt.verify(token, JWT_SECRET)
        return res.status(200).json({ valid: true, user: decoded })
    }
    catch(error) {
        return res.status(401).json({ valid: false, error: 'Invalid or expired token' })
    }
}
