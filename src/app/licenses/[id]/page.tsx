import { Metadata } from "next"
import { LicenseDetails } from "@/components/licenses/LicenseDetails"
import { notFound } from "next/navigation"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"
import { License } from "@/types/License"
import { Company } from "@/types/Company"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const resolvedParams = await params
    const license = await getLicense(resolvedParams.id) // Fetch license details
    
    // If license is not found, return a metadata object for 404
    if (!license) {
        return {
            title: "Licença não encontrada"
        }
    }

    return {
        title: `Licença ${license.number}`
    }
}

async function getLicense(id: string): Promise<License | null> {
    try {
        const response = await api.get(`/license/${id}`)

        if (response.status !== HttpStatusCode.Ok) {
            return null
        }

        return response.data
    } catch {
        // Silent fail for server-side rendering - errors will be handled by notFound()
        return null
    }
}

async function getCompany(id: number): Promise<Company | null> {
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

export default async function LicensePage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const license = await getLicense(resolvedParams.id) // Fetch license details

    // If license is not found, trigger a 404 page
    if (!license) {
        notFound()
    }

    // Fetch company details for the license
    const company = await getCompany(license.companyId)

    // If company is not found, trigger a 404 page
    if (!company) {
        notFound()
    }

    return (
        <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-16 lg:px-32">
            <LicenseDetails license={license} company={company} />
        </div>
    )
}