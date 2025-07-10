"use client"

import { License, Company } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"

interface LicenseDetailsProps {
  license: License
  company: Company
}

export function LicenseDetails({ license, company }: LicenseDetailsProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir esta licença?")) return

    setIsDeleting(true)
    try {
      const response = await api.delete(`/license/${license.id}`)

      if (response.status !== HttpStatusCode.NoContent) {
        throw new Error("Erro ao excluir licença")
      }

      router.push(`/company/${company.id}`)
    } catch (error) {
      console.error("Erro ao excluir licença:", error)
      alert("Erro ao excluir licença")
    } finally {
      setIsDeleting(false)
    }
  }

  const isExpired = new Date(license.expiresAt) < new Date()
  const isExpiringSoon = new Date(license.expiresAt) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/company/${company.id}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">Licença {license.number}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/licenses/${license.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Link>
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            <Trash2 className="h-4 w-4 mr-2" />
            {isDeleting ? "Excluindo..." : "Excluir"}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações da Licença</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número</p>
              <p className="text-lg">{license.number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Órgão Emissor</p>
              <p className="text-lg">{license.agency}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Data de Emissão</p>
              <p className="text-lg">
                {new Date(license.issuedAt).toLocaleDateString("pt-BR")}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Data de Vencimento</p>
              <div className="flex items-center gap-2">
                <p className="text-lg">
                  {new Date(license.expiresAt).toLocaleDateString("pt-BR")}
                </p>
                {isExpired && (
                  <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                    Vencida
                  </span>
                )}
                {!isExpired && isExpiringSoon && (
                  <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                    Vence em breve
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Empresa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium">{company.name}</p>
              <p className="text-sm text-muted-foreground">{company.cnpj}</p>
              <p className="text-sm text-muted-foreground">
                {company.city}, {company.state}
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href={`/company/${company.id}`}>
                Ver Empresa
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
