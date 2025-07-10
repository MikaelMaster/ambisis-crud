import { BrazilState } from "@/enums/BrazilState"
import { int, mysqlEnum, mysqlTable, varchar } from "drizzle-orm/mysql-core"

export const companies = mysqlTable('companies', {
    id: int('id').primaryKey().autoincrement(),
    name: varchar('name', { length: 100 }).notNull(),
    cnpj: varchar('cnpj', { length: 18 }).notNull().unique(),
    cep: varchar('cep', { length: 9 }).notNull(),
    street: varchar('street', { length: 100 }).notNull(),
    number: varchar('number', { length: 10 }).notNull(),
    city: varchar('city', { length: 50 }).notNull(),
    state: mysqlEnum('state', BrazilState).notNull(),
    district: varchar('district', { length: 50 }).notNull(),
    complement: varchar('complement', { length: 50 })
})