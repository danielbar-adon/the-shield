import type { NextFunction, Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { registerValidation, loginValidation } from '../validators/auth.validator.js'
import { AppError } from '../utils/appError.js'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { eq } from 'drizzle-orm'

const JWT_SECRET = process.env.JWT_SECRET || 'SuperSecretHospitalKey2026'
export const registerDoctor = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = registerValidation.parse(req.body)
        const { email, password } = validatedData;
        const [existingDoctor] = await db.select().from(users).where(eq(users.email, email))
        if (existingDoctor) {
            throw new AppError('Email is already registered. Please go to Login.', 409)
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds)

        const [newDoctor] = await db.insert(users).values({
            email,
            password: hashedPassword,
        }).returning()
        if (!newDoctor) {
            throw new AppError('Failed to retrieve registered doctor data from database', 500)
        }
        return res.status(201).json({ 
            status: 'success',
            message: 'Doctor registered securely!', 
            doctor: { id: newDoctor.id, email: newDoctor.email } 
        })
    }
    catch (error) {
        next(error)
    }
}
export const loginDoctor = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = loginValidation.parse(req.body);
        const { email, password } = validatedData;

        const [doctor] = await db.select().from(users).where(eq(users.email, email))
        if (!doctor) {
            throw new AppError('Invalid email or password', 401)
        }
        const isPasswordValid = await bcrypt.compare(password, doctor.password)
        if (!isPasswordValid) {
            throw new AppError('Invalid email or password', 401)
        }
        const token = jwt.sign(
            { id: doctor.id, email: doctor.email, role: 'doctor' },
            JWT_SECRET,
            { expiresIn: '1h' }
        )
        return res.status(200).json({
            status: 'success',
            message: 'Logged in successfully!',
            token
        })
    }
    catch (error) {
        next(error)
    }
}
export const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { token } = req.body
        if (!token) {
            throw new AppError('Token is required for verification', 400)
        }
        const decoded = jwt.verify(token, JWT_SECRET);
        return res.status(200).json({ valid: true, user: decoded })
    }
    catch (error) {
        next(new AppError('Invalid or expired token', 401))
    }
}
