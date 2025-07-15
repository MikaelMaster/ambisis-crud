"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog"
import { ArrowLeft, Edit, Loader2, PlusCircle, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { deleteCompany } from "@/app/actions/company"
import { Company } from "@/types/Company"
import { License } from "@/types/License"

interface CompanyDetailsProps {
  company: Company
  licenses: License[]
}

export function CompanyDetails({ company, licenses }: CompanyDetailsProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [isAlertOpen, setIsAlertOpen] = useState(false)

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
      setIsDeleting(false)
    }
  }

  const handleLicenseClick = (licenseId: number) => {
    router.push(`/licenses/${licenseId}`)
  }

  useEffect(() => {
    if (document.location.hash === "#delete") {
      setIsAlertOpen(true)
    }
  }, [])

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <Button variant="outline" size="sm" asChild className="w-fit">
            <Link href="/">
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Voltar</span>
            </Link>
          </Button>

          <h1 className="text-xl sm:text-2xl font-bold break-words">{company.name}</h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link href={`/company/${company.id}/edit`}>
              <Edit size={16} />
              <span>Editar</span>
            </Link>
          </Button>

          <AlertDialog
            open={isAlertOpen}
            onOpenChange={(open) => {
              setIsAlertOpen(open)
              if (open) {
                router.replace("#delete")
              } else {
                router.replace("#")
              }
            }}
          >
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="cursor-pointer w-full sm:w-auto" disabled={isDeleting}>
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                <span>Excluir</span>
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
                <AlertDialogCancel className="cursor-pointer" disabled={isDeleting}>Cancelar</AlertDialogCancel>
                <Button
                  onClick={handleDelete}
                  variant="destructive"
                  disabled={isDeleting}
                  className="text-white cursor-pointer"
                >
                  {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                  <span>Excluir</span>
                </Button>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Nome</p>
              <p className="text-base sm:text-lg break-words">{company.name}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">CNPJ</p>
              <p className="text-base sm:text-lg">{company.cnpj}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Endereço</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">CEP</p>
              <p className="text-base sm:text-lg">{company.cep}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Estado</p>
              <p className="text-base sm:text-lg">{company.state}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cidade</p>
              <p className="text-base sm:text-lg break-words">{company.city}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Bairro</p>
              <p className="text-base sm:text-lg break-words">{company.district}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">Rua</p>
              <p className="text-base sm:text-lg break-words">{company.street}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número</p>
              <p className="text-base sm:text-lg">{company.number}</p>
            </div>
            <div className="sm:col-span-2 lg:col-span-2">
              <p className="text-sm font-medium text-muted-foreground">Complemento</p>
              <p className="text-base sm:text-lg break-words">{(company.complement === "" || !company.complement) ? "N/A" : company.complement}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle className="text-lg sm:text-xl">Licenças Ambientais</CardTitle>
          <Button asChild size="sm" className="w-full sm:w-auto">
            <Link href={`/licenses/new?companyId=${company.id}`}>
              <PlusCircle size={16} />
              <span>Nova Licença</span>
            </Link>
          </Button>
        </CardHeader>

        <CardContent className="p-0 sm:p-6">
          {/* Mobile view - Cards */}
          <div className="block sm:hidden">
            {licenses.map((license) => (
              <div
                key={license.id}
                className="border-b last:border-b-0 p-4 cursor-pointer hover:bg-muted/50"
                onClick={() => handleLicenseClick(license.id)}
              >
                <div className="font-medium text-sm mb-2">{license.number}</div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>Órgão: {license.agency}</div>
                  <div>Emissão: {`${new Date(license.issuedAt).toLocaleDateString("pt-BR")}`}</div>
                  <div>Vencimento: {new Date(license.expiresAt).toLocaleDateString("pt-BR")}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop view - Table */}
          <div className="hidden sm:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead className="hidden md:table-cell">Órgão</TableHead>
                  <TableHead className="hidden lg:table-cell">Data de Emissão</TableHead>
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
                    <TableCell className="font-medium">
                      <div>{license.number}</div>
                      <div className="md:hidden text-xs text-muted-foreground mt-1">
                        {license.agency}
                      </div>
                    </TableCell>

                    <TableCell className="hidden md:table-cell">{license.agency}</TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {new Date(license.issuedAt).toLocaleDateString("pt-BR")}
                    </TableCell>

                    <TableCell>
                      <div>{new Date(license.expiresAt).toLocaleDateString("pt-BR")}</div>
                      <div className="lg:hidden text-xs text-muted-foreground mt-1">
                        Emitida: {new Date(license.issuedAt).toLocaleDateString("pt-BR")}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {licenses.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Nenhuma licença encontrada.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
