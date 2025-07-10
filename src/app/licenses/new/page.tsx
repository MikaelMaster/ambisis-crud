import { Metadata } from "next"
import { LicenseForm } from "@/components/licenses/LicenseForm"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
    title: "Nova Licença Ambiental"
}

export default async function NewLicensePage({ searchParams }: { searchParams: Promise<{ companyId?: string }> }) {
    const resolvedSearchParams = await searchParams
    const companyId = resolvedSearchParams.companyId ? parseInt(resolvedSearchParams.companyId) : null

    if (!companyId) {
        notFound()
    }

    return (
        <div className="container mx-auto py-16 px-32">
            <LicenseForm companyId={companyId} mode="create" />
        </div>
    )
}