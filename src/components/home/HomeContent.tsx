"use server"

import { api } from "@/services/api"
import { Company } from "@/types"
import { CompaniesTable } from "./CompaniesTable"

async function getCompanies(): Promise<Company[]> {
    try {
        const response = await api.get('/company')

        if (response.status !== 200) {
            throw new Error('Failed to fetch companies')
        }

        return response.data
    } catch (error) {
        console.error('Error fetching companies:', error)
        return []
    }
}

export default async function HomeContent() {
    const companies = await getCompanies()

    return (
        <>
            <div className="mb-8 ml-4">
                <h1 className="text-3xl font-bold">Sistema de Gestão Ambiental</h1>
                <p className="text-muted-foreground mt-1">
                    Gerencie empresas e suas licenças ambientais.
                </p>
            </div>

            <CompaniesTable companies={companies} />
        </>
    )
}