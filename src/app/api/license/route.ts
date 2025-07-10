import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { licenseSchema } from '@/lib/schemas'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { licenses } from '@/db/schema/licenses'
import { companies } from '@/db/schema/companies'
import { HttpStatusCode } from 'axios'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const data = licenseSchema.parse(body)

        const result = await db.transaction(async (tx) => {
            // Check if the company exists
            const company = await tx
                .select({ id: companies.id })
                .from(companies)
                .where(eq(companies.id, data.companyId))
                .limit(1)
            if (company.length === 0) {
                return NextResponse.json(
                    { error: 'Company not found' },
                    { status: HttpStatusCode.NotFound }
                )
            }

            // Convert date strings to Date objects
            const licenseData = {
                ...data,
                issuedAt: new Date(data.issuedAt),
                expiresAt: new Date(data.expiresAt)
            }

            const [inserted] = await tx
                .insert(licenses)
                .values(licenseData)
                .$returningId()

            const [newLicense] = await tx
                .select()
                .from(licenses)
                .where(eq(licenses.id, inserted.id))
                .limit(1)

            return newLicense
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

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const companyId = searchParams.get('companyId')

        if (companyId) {
            const companyIdNum = Number(companyId)
            if (isNaN(companyIdNum)) {
                return NextResponse.json({ error: 'Invalid company ID' }, { status: HttpStatusCode.BadRequest })
            }
            
            const companyLicenses = await db
                .select()
                .from(licenses)
                .where(eq(licenses.companyId, companyIdNum))
                .orderBy(licenses.expiresAt)

            return NextResponse.json(companyLicenses)
        } else {
            const allLicenses = await db
                .select()
                .from(licenses)
                .orderBy(licenses.expiresAt)

            return NextResponse.json(allLicenses)
        }
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}