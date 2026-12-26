import 'dotenv/config'
import {drizzle} from 'drizzle-orm/postgres-js'
import {migrate} from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'
import { AppError } from '../error/AppError.js'

const database_url = process.env.DATABASE_URL?.trim()
if(!database_url){
    throw new AppError(404,'Database url is missing')
}

const client = postgres(database_url, {max:1})
const db = drizzle({connection:{url:database_url,max:1}})

async function main() {
    try {
      await migrate(db, {
        migrationsFolder: './src/drizzle/migrations',
      });
    } finally {
      await client.end();
    }
  }
  
  main();
  