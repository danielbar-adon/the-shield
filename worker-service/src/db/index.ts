import { drizzle } from "drizzle-orm/node-postgres"
import pg from 'pg'
import { logger } from "../utils/logger.js"

const databaseUrl = process.env.DATABASE_URL || 'postgres://postgres:mysecretpassword@postgres-db:5432/the_shield_db'
const pool = new pg.Pool({
    connectionString: databaseUrl,
})
export const db = drizzle(pool)
logger.info('🗄️  [Worker-DB] Database connection pool initialized successfully via Drizzle!')