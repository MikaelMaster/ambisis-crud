"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { ArrowLeft, Edit, Loader2, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { deleteLicense } from "@/app/actions/license"
import { License } from "@/types/License"
import { Company } from "@/types/Company"

interface LicenseDetailsProps {
  license: License
  company: Company
}

export function LicenseDetails({ license, company }: LicenseDetailsProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [isAlertOpen, setIsAlertOpen] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const result = await deleteLicense(license.id)

      if (!result.success) {
        throw new Error(result.error)
      }

      toast.success("Licença excluída", {
        description: `A licença "${license.number}" foi excluída com sucesso.`
      })

      router.push(`/company/${company.id}`)
    } catch (error) {
      toast.error("Erro ao excluir licença", {
        description: error instanceof Error ? error.message : "Ocorreu um erro inesperado ao tentar excluir a licença."
      })
      setIsDeleting(false)
    }
  }

  const isExpired = useMemo(() => {
    return new Date(license.expiresAt) < new Date()
  }, [license.expiresAt])

  const isExpiringSoon = useMemo(() => {
    return new Date(license.expiresAt) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  }, [license.expiresAt])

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
            <Link href={`/company/${company.id}`}>
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Voltar</span>
            </Link>
          </Button>

          <h1 className="text-xl sm:text-2xl font-bold break-words">Licença {license.number}</h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link href={`/licenses/${license.id}/edit`}>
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
                  {`Tem certeza que deseja excluir a licença "${license.number}"? Esta ação não pode ser desfeita.`}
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
          <CardTitle>Informações da Licença</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número</p>
              <p className="text-base sm:text-lg break-words">{license.number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Órgão Emissor</p>
              <p className="text-base sm:text-lg break-words">{license.agency}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Data de Emissão</p>
              <p className="text-base sm:text-lg">
                {new Date(license.issuedAt).toLocaleDateString('pt-BR')}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">Data de Vencimento</p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <p className="text-base sm:text-lg">
                  {new Date(license.expiresAt).toLocaleDateString('pt-BR')}
                </p>

                {!isExpired && !isExpiringSoon && (
                  <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-md w-fit">
                    Válida
                  </span>
                )}
                {isExpired && (
                  <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-md w-fit">
                    Vencida
                  </span>
                )}
                {!isExpired && isExpiringSoon && (
                  <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-md w-fit">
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-base sm:text-lg font-medium break-words">{company.name}</p>
              <p className="text-sm text-muted-foreground">{company.cnpj}</p>
              <p className="text-sm text-muted-foreground">
                {company.city}, {company.state}
              </p>
            </div>

            <Button variant="outline" asChild className="w-full sm:w-auto">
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
