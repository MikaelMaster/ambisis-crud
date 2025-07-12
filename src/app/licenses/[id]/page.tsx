import { Metadata } from "next"
import { LicenseDetails } from "@/components/licenses/LicenseDetails"
import { License, Company } from "@/types"
import { notFound } from "next/navigation"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const resolvedParams = await params
    const license = await getLicense(resolvedParams.id)
    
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
    const license = await getLicense(resolvedParams.id)

    if (!license) {
        notFound()
    }

    const company = await getCompany(license.companyId)

    if (!company) {
        notFound()
    }

    return (
        <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-16 lg:px-32">
            <LicenseDetails license={license} company={company} />
        </div>
    )
}