import { int, mysqlTable, varchar, uniqueIndex, datetime } from "drizzle-orm/mysql-core"
import { companies } from "./companies"

export const licenses = mysqlTable('licenses', {
    id: int('id').primaryKey().autoincrement(),
    companyId: int('company_id').references(() => companies.id, {
        onDelete: 'cascade'
    }),
    number: varchar('number', { length: 50 }).notNull(),
    agency: varchar('agency', { length: 255 }).notNull(),
    issuedAt: datetime('issued_at').notNull(),
    expiresAt: datetime('expires_at').notNull()
}, (table) => [
    // Unique index for company and license number,
    // ensures that a company cannot have two licenses with the same number.
    uniqueIndex('company_license_number_idx').on(table.companyId, table.number)
])