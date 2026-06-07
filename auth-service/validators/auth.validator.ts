import { z } from 'zod'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const registerValidation = z.object({
    email: z.string().regex(emailRegex, 'Invalid email format'),
    password: z.string().min(6, { message: 'Password must be at least 6 characters long' })
})
export const loginValidation = z.object({
    email: z.string().regex(emailRegex, 'Invalid email format'),
    password: z.string().min(1, 'Password is required')
})