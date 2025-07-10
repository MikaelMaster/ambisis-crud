"use client"

import { Company, License } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ArrowLeft, Edit, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"

interface CompanyDetailsProps {
  company: Company
  licenses: License[]
}

export function CompanyDetails({ company, licenses }: CompanyDetailsProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir esta empresa?")) return

    setIsDeleting(true)
    try {
      const response = await api.delete(`/company/${company.id}`)

      if (response.status !== HttpStatusCode.NoContent) {
        throw new Error("Erro ao excluir empresa")
      }

      router.push("/")
    } catch (error) {
      console.error("Erro ao excluir empresa:", error)
      alert("Erro ao excluir empresa")
    } finally {
      setIsDeleting(false)
    }
  }

  const handleLicenseClick = (licenseId: number) => {
    router.push(`/licenses/${licenseId}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">{company.name}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/company/${company.id}/edit`}>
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
          <CardTitle>Informações da Empresa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Nome</p>
              <p className="text-lg">{company.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">CNPJ</p>
              <p className="text-lg">{company.cnpj}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">CEP</p>
              <p className="text-lg">{company.cep}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Rua</p>
              <p className="text-lg">{company.street}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cidade</p>
              <p className="text-lg">{company.city}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Estado</p>
              <p className="text-lg">{company.state}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Bairro</p>
              <p className="text-lg">{company.district}</p>
            </div>
            {company.complement && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Complemento</p>
                <p className="text-lg">{company.complement}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Licenças Ambientais</CardTitle>
          <Button asChild>
            <Link href={`/licenses/new?companyId=${company.id}`}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Licença
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Órgão</TableHead>
                <TableHead>Data de Emissão</TableHead>
                <TableHead>Data de Vencimento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {licenses.map((license) => (
                <TableRow
                  key={license.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleLicenseClick(license.id)}
                >
                  <TableCell className="font-medium">{license.number}</TableCell>
                  <TableCell>{license.agency}</TableCell>
                  <TableCell>
                    {new Date(license.issuedAt).toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell>
                    {new Date(license.expiresAt).toLocaleDateString("pt-BR")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {licenses.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma licença encontrada
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
