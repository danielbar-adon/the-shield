import nodemailer from 'nodemailer'
import { logger } from './logger.js'

export const sendMedicalReportEmail = async (
    doctorEmail: string,
    patientName: string,
    aiReport: string
): Promise<void> => {
    try {
        const testAccount = await nodemailer.createTestAccount()
        const transporter = nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            }
        })
        const mailOptions = {
            from: '"The Shield AI Engine 🛡️🤖" <ai-engine@theshield.com>',
            to: doctorEmail,
            subject: `🚨 [Diagnosis Ready] Medical Record Processed Successfully for: ${patientName}`,
            text: `Dear Doctor,\n\nWe are pleased to inform you that The Shield's AI Diagnostic Engine has completed analyzing the scan for your patient, ${patientName}.\n\n=========================================\n${aiReport}\n=========================================\n\nBest regards,\nThe Shield Medical Security Team.`,
        }
        const info = await transporter.sendMail(mailOptions)
        logger.info(`✉️  [Email-Service] Mail sent securely to doctor: ${doctorEmail}`)
        logger.info(`🔗 [Preview URL]: ${nodemailer.getTestMessageUrl(info)}`)
    }
    catch(emailError) {
        logger.error(`⚠️ [Email-Service Error] Failed to dispatch automated report email: ${emailError}`)
    }
}