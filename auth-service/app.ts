import express from 'express'
import authRoutes from './routes/auth.routes.js'

const app = express()
const PORT = 3000
app.use(express.json())
app.use(authRoutes)
app.listen(PORT, () => {
    console.log(`🚀 The Shield is officially ALIVE on port 3000!`)
})