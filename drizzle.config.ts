import { Config } from "drizzle-kit";

export default {
    schema: [
        "./src/db/schema/companies.ts",
        "./src/db/schema/licenses.ts",
    ],
    out: "./drizzle",
    dialect: "mysql",
    dbCredentials: {
        host: "127.0.0.1",
        port: 3306,
        user: "root",
        password: "12345",
        database: "ambisis"
    }
} satisfies Config