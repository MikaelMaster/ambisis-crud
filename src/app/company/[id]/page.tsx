import { Metadata } from "next"
import { CompanyDetails } from "@/components/company/CompanyDetails"
import { Company, License } from "@/types"
import { notFound } from "next/navigation"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"

export const metadata: Metadata = {
    title: "Empresa"
}

async function getCompany(id: string): Promise<Company | null> {
    try {
        const response = await api.get(`/company/${id}`)

        if (response.status !== HttpStatusCode.Ok) {
            return null
        }

        return response.data
    } catch (error) {
        console.error('Error fetching company:', error)
        return null
    }
}

async function getCompanyLicenses(companyId: string): Promise<License[]> {
    try {
        const response = await api.get(`/license?companyId=${companyId}`)

        if (response.status !== HttpStatusCode.Ok) {
            return []
        }

        return response.data
    } catch (error) {
        console.error('Error fetching licenses:', error)
        return []
    }
}

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const company = await getCompany(resolvedParams.id)
    if (!company) {
        notFound()
    }

    const licenses = await getCompanyLicenses(resolvedParams.id)

    return (
        <div className="container mx-auto py-16 px-32">
            <CompanyDetails company={company} licenses={licenses} />
        </div>
    )
}