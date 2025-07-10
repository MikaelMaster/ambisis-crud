import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as companies from './schema/companies'
import * as licenses from './schema/licenses'

const pool = mysql.createPool({
    uri: process.env.DB_URL,
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT ?? "10"),
    maxIdle: parseInt(process.env.DB_MAX_IDLE ?? "10")
})

export const db = drizzle(pool, { schema: { ...companies, ...licenses }, mode: 'default' })