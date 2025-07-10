import { NextResponse } from 'next/server'
import { db } from '@/db'
import { companies } from '@/db/schema/companies'
import { HttpStatusCode } from 'axios'

export async function GET() {
    try {
        const allCompanies = await db
            .select()
            .from(companies)
            .orderBy(companies.name)

        const response = NextResponse.json(allCompanies)
        
        // Add cache control headers to prevent caching
        response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
        response.headers.set('Pragma', 'no-cache')
        response.headers.set('Expires', '0')
        response.headers.set('Surrogate-Control', 'no-store')

        return response
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({ error: 'Internal server error' }, { status: HttpStatusCode.InternalServerError })
    }
}