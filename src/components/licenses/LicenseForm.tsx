"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { licenseSchema } from "@/lib/schemas"
import { License } from "@/types"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { createLicense, updateLicense } from "@/app/actions/license"
import { format, parse } from "date-fns"
import { DatePicker } from "@/components/ui/date-picker"

type FormData = z.infer<typeof licenseSchema>

interface LicenseFormProps {
  license?: License
  companyId: number
  mode: "create" | "edit"
}

export function LicenseForm({ license, companyId, mode }: LicenseFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(licenseSchema),
    defaultValues: {
      companyId: companyId,
      number: license?.number || "",
      agency: license?.agency || "",
      issuedAt: license?.issuedAt || "",
      expiresAt: license?.expiresAt || "",
    },
  })

  // Helper functions to convert between string and Date
  const parseDate = (dateString: string): Date | undefined => {
    if (!dateString) return undefined
    try {
      return parse(dateString, "yyyy-MM-dd", new Date())
    } catch {
      return undefined
    }
  }

  const formatDateForSubmission = (date: Date | undefined): string => {
    if (!date) return ""
    return format(date, "yyyy-MM-dd")
  }

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      // Create FormData object for server action
      const formData = new FormData()
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value?.toString() || "")
      })

      let result
      if (mode === "create") {
        result = await createLicense(formData)
      } else {
        result = await updateLicense(license!.id, formData)
      }

      if (!result.success) {
        throw new Error(result.error)
      }

      toast.success(
        mode === "create" ? "Licença criada" : "Licença atualizada",
        {
          description: mode === "create"
            ? `A licença "${result.data!.number}" foi criada com sucesso.`
            : `A licença "${result.data!.number}" foi atualizada com sucesso.`
        }
      )

      router.push(`/licenses/${result.data!.id}`)
    } catch (error) {
      toast.error("Erro ao salvar licença", {
        description: error instanceof Error ? error.message : "Ocorreu um erro inesperado ao salvar a licença."
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href={license ? `/licenses/${license.id}` : `/company/${companyId}`}>
            <ArrowLeft size={18} />
            Voltar
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">
          {mode === "create" ? "Nova Licença" : "Editar Licença"}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {mode === "create" ? "Criar Nova Licença" : "Editar Licença"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-2 gap-4">

                <FormField
                  control={form.control}
                  name="number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número da Licença</FormLabel>
                      <FormControl>
                        <Input placeholder="Número da licença" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="agency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Órgão Emissor</FormLabel>
                      <FormControl>
                        <Input placeholder="Órgão emissor" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="issuedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Emissão</FormLabel>
                      <FormControl>
                        <DatePicker
                          date={parseDate(field.value)}
                          onDateChange={(date: Date | undefined) => {
                            field.onChange(formatDateForSubmission(date))
                          }}
                          placeholder="Selecione a data de emissão"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Vencimento</FormLabel>
                      <FormControl>
                        <DatePicker
                          date={parseDate(field.value)}
                          onDateChange={(date: Date | undefined) => {
                            field.onChange(formatDateForSubmission(date))
                          }}
                          placeholder="Selecione a data de vencimento"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" asChild>
                  <Link href={license ? `/licenses/${license.id}` : `/company/${companyId}`}>Cancelar</Link>
                </Button>
                <Button type="submit" className="w-20 cursor-pointer" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : mode === "create" ? "Criar" : "Salvar"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
