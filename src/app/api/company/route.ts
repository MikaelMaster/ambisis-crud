import { NextResponse } from 'next/server'
import { db } from '@/db'
import { companies } from '@/db/schema/companies'
import { HttpStatusCode } from 'axios'

export async function GET() {
    try {
        // Fetch all companies from the database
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