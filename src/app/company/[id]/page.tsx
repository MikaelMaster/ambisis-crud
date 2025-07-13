import { Metadata } from "next"
import { CompanyDetails } from "@/components/company/CompanyDetails"
import { notFound } from "next/navigation"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"
import { Company } from "@/types/Company"
import { License } from "@/types/License"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const resolvedParams = await params
    const company = await getCompany(resolvedParams.id) // Fetch company details
    
    // If company is not found, return a metadata object for 404
    if (!company) {
        return {
            title: "Empresa não encontrada"
        }
    }

    return {
        title: company.name
    }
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

async function getCompanyLicenses(companyId: string): Promise<License[]> {
    try {
        const response = await api.get(`/license?companyId=${companyId}`)

        if (response.status !== HttpStatusCode.Ok) {
            return []
        }

        return response.data
    } catch {
        // Silent fail for server-side rendering - errors will be handled by notFound()
        return []
    }
}

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const company = await getCompany(resolvedParams.id) // Fetch company details

    // If company is not found, trigger a 404 page
    if (!company) {
        notFound()
    }

    // Fetch licenses for the company
    const licenses = await getCompanyLicenses(resolvedParams.id)

    return (
        <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-16 lg:px-32">
            <CompanyDetails company={company} licenses={licenses} />
        </div>
    )
}