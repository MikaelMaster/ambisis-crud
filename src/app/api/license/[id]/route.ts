import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { licenseSchema } from '@/lib/schemas'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { licenses } from '@/db/schema/licenses'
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
        const [license] = await db
            .select()
            .from(licenses)
            .where(eq(licenses.id, id))
            .limit(1)
        if (!license) {
            return NextResponse.json({ error: 'License not found' }, { status: HttpStatusCode.NotFound })
        }

        return NextResponse.json(license)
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
        const data = licenseSchema.parse(body)

        const result = await db.transaction(async (tx) => {
            const existing = await tx
                .select({ id: licenses.id })
                .from(licenses)
                .where(eq(licenses.id, id))
                .limit(1)
            if (existing.length === 0) {
                return NextResponse.json({ error: 'License not found' }, { status: HttpStatusCode.NotFound })
            }

            // Convert date strings to Date objects
            const licenseData = {
                ...data,
                issuedAt: new Date(data.issuedAt),
                expiresAt: new Date(data.expiresAt)
            }

            await tx
                .update(licenses)
                .set(licenseData)
                .where(eq(licenses.id, id))
                .limit(1)

            const [updatedLicense] = await tx
                .select()
                .from(licenses)
                .where(eq(licenses.id, id))
                .limit(1)

            return updatedLicense
        })

        return NextResponse.json(result)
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
        const result = await db.delete(licenses).where(eq(licenses.id, id)).limit(1)
        if (result[0].affectedRows === 0) {
            return NextResponse.json({ error: 'License not found' }, { status: HttpStatusCode.NotFound })
        }

        return new NextResponse(null, { status: HttpStatusCode.NoContent })
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}