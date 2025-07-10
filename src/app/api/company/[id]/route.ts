import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { and, eq, ne } from 'drizzle-orm'
import { companySchema } from '@/lib/schemas'
import { db } from '@/db'
import { companies } from '@/db/schema/companies'
import { HttpStatusCode } from 'axios'

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const resolvedParams = await params

    const id = Number(resolvedParams.id)
    if (isNaN(id)) {
        return NextResponse.json({ error: 'Invalid ID' }, { status: HttpStatusCode.BadRequest })
    }

    try {
        const [company] = await db
            .select()
            .from(companies)
            .where(eq(companies.id, id))
            .limit(1)
        if (!company) {
            return NextResponse.json({ error: 'Company not found' }, { status: HttpStatusCode.NotFound })
        }

        return NextResponse.json(company)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const resolvedParams = await params

    const id = Number(resolvedParams.id)
    if (isNaN(id)) {
        return NextResponse.json({ error: 'Invalid ID' }, { status: HttpStatusCode.BadRequest })
    }

    try {
        const body = await req.json()
        const data = companySchema.parse(body)

        const result = await db.transaction(async (tx) => {
            const existing = await tx
                .select({ id: companies.id })
                .from(companies)
                .where(eq(companies.id, id))
                .limit(1)
            if (existing.length === 0) {
                return NextResponse.json({ error: 'Company not found' }, { status: HttpStatusCode.NotFound })
            }

            // Check if a company with the same CNPJ already exists, excluding the current company obviously.
            const hasConflictingCNPJ = await tx
                .select({ id: companies.id })
                .from(companies)
                .where(and(eq(companies.cnpj, data.cnpj), ne(companies.id, id)))
                .limit(1)
            if (hasConflictingCNPJ.length > 0) {
                return NextResponse.json(
                    { error: 'CNPJ already exists for another company' },
                    { status: HttpStatusCode.Conflict }
                )
            }

            await tx
                .update(companies)
                .set(data)
                .where(eq(companies.id, id))
                .limit(1)

            const [updatedCompany] = await tx
                .select()
                .from(companies)
                .where(eq(companies.id, id))
                .limit(1)

            return updatedCompany
        })

        return NextResponse.json(result)
    } catch (error: any) {
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.issues },
                { status: 400 }
            )
        }

        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const resolvedParams = await params

    const id = Number(resolvedParams.id)
    if (isNaN(id)) {
        return NextResponse.json({ error: 'Invalid ID' }, { status: HttpStatusCode.BadRequest })
    }

    try {
        const result = await db.delete(companies).where(eq(companies.id, id)).limit(1)
        if (result[0].affectedRows === 0) {
            return NextResponse.json({ error: 'Company not found' }, { status: HttpStatusCode.NotFound })
        }

        return new NextResponse(null, { status: HttpStatusCode.NoContent })
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}