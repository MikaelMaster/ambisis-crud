"use server"

import { api } from "@/services/api"
import { CompaniesTable } from "./CompaniesTable"
import { HttpStatusCode } from "axios"
import { unstable_noStore } from "next/cache"
import { Company } from "@/types/Company"

async function getCompanies(): Promise<Company[]> {
    // Ensure this function is not cached.
    // Yes, it's needed, otherwise sometimes the data is not fresh.
    //
    // The correct here would be to use SWR, but since is a simple project,
    // we can just use this to ensure the data is always fresh.
    unstable_noStore()

    try {
        const response = await api.get('/company')

        if (response.status !== HttpStatusCode.Ok) {
            throw new Error('Failed to fetch companies')
        }

        return response.data
    } catch {
        // Silent fail for server-side rendering - errors will be handled by 404
        return []
    }
}

export default async function HomeContent() {
    const companies = await getCompanies()

    return (
        <>
            <div className="mb-6 sm:mb-8 px-2 sm:px-4">
                <h1 className="text-2xl sm:text-3xl font-bold">Sistema de Gestão Ambiental</h1>
                <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                    Gerencie empresas e suas licenças ambientais.
                </p>
            </div>

            <CompaniesTable companies={companies} />
        </>
    )
}