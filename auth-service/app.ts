import 'dotenv/config'
import express from 'express'
import authRoutes from './src/routes/auth.routes.js'
import { globalErrorHandler } from './src/middlewares/errorHandler.middleware.js'

const app = express()
const PORT = 3000
app.use(express.json())
app.use('/auth', authRoutes)
app.use(globalErrorHandler)
app.listen(PORT, () => {
    console.log(`🚀 The Shield is officially ALIVE on port 3000!`)
})