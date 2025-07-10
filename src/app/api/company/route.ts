import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { companySchema } from '@/lib/schemas'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { companies } from '@/db/schema/companies'
import { HttpStatusCode } from 'axios'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const data = companySchema.parse(body)

        const result = await db.transaction(async (tx) => {
            // Check if a company with the same CNPJ already exists.
            const existing = await tx
                .select({ id: companies.id })
                .from(companies)
                .where(eq(companies.cnpj, data.cnpj))
                .limit(1)
            if (existing.length > 0) {
                return NextResponse.json(
                    { error: 'CNPJ already exists' },
                    { status: HttpStatusCode.Conflict }
                )
            }

            const [inserted] = await tx
                .insert(companies)
                .values(data)
                .$returningId()

            const [newCompany] = await tx
                .select()
                .from(companies)
                .where(eq(companies.id, inserted.id))
                .limit(1)

            return newCompany
        })

        return NextResponse.json(result, { status: HttpStatusCode.Created })
    } catch (error: any) {
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.issues },
                { status: HttpStatusCode.BadRequest }
            )
        }

        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}

export async function GET() {
    try {
        const allCompanies = await db
            .select()
            .from(companies)
            .orderBy(companies.name)

        return NextResponse.json(allCompanies)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}