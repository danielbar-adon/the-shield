import type { Request, Response } from 'express'
import Datastore from '@seald-io/nedb'
import bcrypt from 'bcrypt'

const db = new (Datastore as any)({ filename: './users.db', autoload: true})
export const registerDoctor = async (req: Request, res: Response) => {
    const { email, password } = req.body
    try {
        const saltRounds = 10
        const hashedPassword = await bcrypt.hash(password, saltRounds)
        const newDoctor = { email, password: hashedPassword}
        db.insert(newDoctor, (err: any, doc: any) => {
            if(err) {
                return res.status(500).json({ error: 'Failed to register doctor' })
            }
            return res.status(201).json({ 
                message: 'Doctor registered securely!', 
                doctor: { id: doc._id, email: doc.email } 
            })
        })
    }
    catch(error) {
        return res.status(500).json({ error: 'Internal server error during registration' })
    }
}