import { drizzle } from "drizzle-orm/node-postgres"
import pg from 'pg'

const databaseUrl = process.env.DATABASE_URL || 'postgres://postgres:mysecretpassword@postgres-db:5432/the_shield_db'
const pool = new pg.Pool({
    connectionString: databaseUrl,
})
export const db = drizzle(pool)
console.log('🗄️  [Worker-DB] Database connection pool initialized successfully via Drizzle!')