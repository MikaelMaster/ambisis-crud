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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ArrowLeft, Edit, Loader2, PlusCircle, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { deleteCompany } from "@/app/actions/company"

interface CompanyDetailsProps {
  company: Company
  licenses: License[]
}

export function CompanyDetails({ company, licenses }: CompanyDetailsProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const result = await deleteCompany(company.id)

      if (!result.success) {
        throw new Error(result.error)
      }

      toast.success("Empresa excluída", {
        description: `A empresa "${company.name}" foi excluída com sucesso.`
      })

      router.push("/")
    } catch (error) {
      toast.error("Erro ao excluir empresa", {
        description: error instanceof Error ? error.message : "Ocorreu um erro inesperado ao tentar excluir a empresa."
      })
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
              <ArrowLeft size={18} />
              Voltar
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">{company.name}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/company/${company.id}/edit`}>
              <Edit size={18} />
              Editar
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="cursor-pointer" disabled={isDeleting}>
                {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                Excluir
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                <AlertDialogDescription>
                  {`Tem certeza que deseja excluir a empresa "${company.name}"? Esta ação não pode ser desfeita e todas as licenças associadas também serão excluídas.`}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="cursor-pointer">Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
                >
                  {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Endereço</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">CEP</p>
              <p className="text-lg">{company.cep}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Estado</p>
              <p className="text-lg">{company.state}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cidade</p>
              <p className="text-lg">{company.city}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Bairro</p>
              <p className="text-lg">{company.district}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">Rua</p>
              <p className="text-lg">{company.street}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número</p>
              <p className="text-lg">{company.number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Complemento</p>
              <p className="text-lg">{company.complement ?? "N/A"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Licenças Ambientais</CardTitle>
          <Button asChild>
            <Link href={`/licenses/new?companyId=${company.id}`}>
              <PlusCircle size={18} />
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
              Nenhuma licença encontrada.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
