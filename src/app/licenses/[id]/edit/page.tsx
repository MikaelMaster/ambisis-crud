import { Metadata } from "next"
import { LicenseForm } from "@/components/licenses/LicenseForm"
import { notFound } from "next/navigation"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"
import { License } from "@/types/License"

export const metadata: Metadata = {
    title: "Editar Licença Ambiental"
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

export default async function EditLicensePage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const license = await getLicense(resolvedParams.id) // Fetch license details
    
    // If license is not found, trigger a 404 page
    if (!license) {
        notFound()
    }

    return (
        <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-16 lg:px-32">
            <LicenseForm license={license} companyId={license.companyId} mode="edit" />
        </div>
    )
}
