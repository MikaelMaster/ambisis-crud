import { Metadata } from "next"
import { CompanyForm } from "@/components/company/CompanyForm"

export const metadata: Metadata = {
    title: "Nova Empresa"
}

export default async function NewCompanyPage() {
    return (
        <div className="container mx-auto py-16 px-32">
            <CompanyForm mode="create" />
        </div>
    )
}