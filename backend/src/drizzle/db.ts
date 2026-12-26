import 'dotenv/config'
import { drizzle } from 'drizzle-orm/postgres-js'

if(!process.env.DATABASE_URL){
    throw new Error('Database_URL is missing')
}

export const db = drizzle(process.env.DATABASE_URL)