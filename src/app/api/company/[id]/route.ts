import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { companies } from '@/db/schema/companies'
import { HttpStatusCode } from 'axios'

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    // Resolve the params to get the company ID
    const resolvedParams = await params

    // Validate the ID parameter
    const id = Number(resolvedParams.id)
    if (isNaN(id)) {
        return NextResponse.json({ error: 'Invalid ID' }, { status: HttpStatusCode.BadRequest })
    }

    try {
        // Fetch the company by ID from the database
        const [company] = await db
            .select()
            .from(companies)
            .where(eq(companies.id, id))
            .limit(1)

        // Check if the company exists
        if (!company) {
            return NextResponse.json({ error: 'Company not found' }, { status: HttpStatusCode.NotFound })
        }

        return NextResponse.json(company)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}