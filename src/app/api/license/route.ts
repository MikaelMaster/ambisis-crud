import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { licenses } from '@/db/schema/licenses'
import { HttpStatusCode } from 'axios'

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