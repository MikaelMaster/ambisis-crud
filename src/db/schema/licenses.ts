import { date, int, mysqlTable, varchar } from "drizzle-orm/mysql-core"
import { companies } from "./companies"

export const licenses = mysqlTable('licenses', {
    id: int('id').primaryKey().autoincrement(),
    companyId: int('company_id').references(() => companies.id, {
        onDelete: 'cascade'
    }),
    number: varchar('number', { length: 50 }).notNull(),
    agency: varchar('agency', { length: 255 }).notNull(),
    issuedAt: date('issued_at').notNull(),
    expiresAt: date('expires_at').notNull()
})