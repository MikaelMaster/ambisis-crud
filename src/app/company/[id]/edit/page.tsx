import { Metadata } from "next"
import { CompanyForm } from "@/components/company/CompanyForm"
import { notFound } from "next/navigation"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"
import { Company } from "@/types/Company"

export const metadata: Metadata = {
    title: "Editar Empresa"
}

async function getCompany(id: string): Promise<Company | null> {
    try {
        const response = await api.get(`/company/${id}`)

        if (response.status !== HttpStatusCode.Ok) {
            return null
        }

        return response.data
    } catch {
        // Silent fail for server-side rendering - errors will be handled by notFound()
        return null
    }
}

export default async function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const company = await getCompany(resolvedParams.id) // Fetch company data

    // Check if company data was retrieved successfully
    if (!company) {
        notFound()
    }

    return (
        <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-16 lg:px-32">
            <CompanyForm company={company} mode="edit" />
        </div>
    )
}