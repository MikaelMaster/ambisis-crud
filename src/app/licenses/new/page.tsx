import { Metadata } from "next"
import { LicenseForm } from "@/components/licenses/LicenseForm"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
    title: "Nova Licença Ambiental"
}

export default async function NewLicensePage({ searchParams }: { searchParams: Promise<{ companyId?: string }> }) {
    const resolvedSearchParams = await searchParams
    const companyId = resolvedSearchParams.companyId ? parseInt(resolvedSearchParams.companyId) : null // Ensure companyId is a number or null

    // Validate companyId
    if (!companyId) {
        notFound()
    }

    return (
        <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-16 lg:px-32">
            <LicenseForm companyId={companyId} mode="create" />
        </div>
    )
}