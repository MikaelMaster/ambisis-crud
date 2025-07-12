import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { licenses } from '@/db/schema/licenses'
import { HttpStatusCode } from 'axios'

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    // Resolve the params to get the license ID
    const resolvedParams = await params

    // Validate the ID parameter
    const id = Number(resolvedParams.id)
    if (isNaN(id)) {
        return NextResponse.json({ error: 'Invalid ID' }, { status: HttpStatusCode.BadRequest })
    }

    try {
        // Fetch the license by ID from the database
        const [license] = await db
            .select()
            .from(licenses)
            .where(eq(licenses.id, id))
            .limit(1)

        // Check if the license exists
        if (!license) {
            return NextResponse.json({ error: 'License not found' }, { status: HttpStatusCode.NotFound })
        }

        return NextResponse.json(license)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}