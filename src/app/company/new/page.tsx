import { Metadata } from "next"
import { CompanyForm } from "@/components/company/CompanyForm"

export const metadata: Metadata = {
    title: "Nova Empresa"
}

export default async function NewCompanyPage() {
    return (
        <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-16 lg:px-32">
            <CompanyForm mode="create" />
        </div>
    )
}