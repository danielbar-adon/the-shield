import { defineConfig } from 'drizzle-kit'

export default defineConfig({
    dialect: 'postgresql',
    schema: './src/db/schema.ts',
    out: './drizzle',
    tablesFilter: ["the_shield_*"],
    dbCredentials: {
        url: process.env.DATABASE_URL!,
    },
})