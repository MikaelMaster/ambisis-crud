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

  // Helper function to normalize date from API to string format
  const normalizeDateToString = (dateValue: string | Date | undefined): string => {
    if (!dateValue) return ""
    
    let date: Date;
    
    if (dateValue instanceof Date) {
      date = dateValue;
    } else if (typeof dateValue === "string") {
      // If it's a string in YYYY-MM-DD format from database, parse it correctly
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        const [year, month, day] = dateValue.split('-').map(Number);
        date = new Date(year, month - 1, day); // Create local date without timezone conversion
      } else {
        date = new Date(dateValue);
      }
    } else {
      return "";
    }
    
    // Use local date components without timezone conversion
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

  const form = useForm<FormData>({
    resolver: zodResolver(licenseSchema),
    defaultValues: {
      companyId: companyId,
      number: license?.number || "",
      agency: license?.agency || "",
      issuedAt: normalizeDateToString(license?.issuedAt),
      expiresAt: normalizeDateToString(license?.expiresAt),
    },
  })

  // Helper functions to convert between string and Date
  const parseDate = (dateString: string): Date | undefined => {
    if (!dateString) return undefined
    try {
      const [year, month, day] = dateString.split('-').map(Number)
      // Create date using local timezone
      return new Date(year, month - 1, day);
    } catch {
      return undefined
    }
  }

  const formatDateForSubmission = (date: Date | undefined): string => {
    if (!date) return ""
    
    // Use local date components without timezone conversion
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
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
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <Button variant="outline" size="sm" asChild className="w-fit">
          <Link href={license ? `/licenses/${license.id}` : `/company/${companyId}`}>
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </Button>
        <h1 className="text-xl sm:text-2xl font-bold">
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                          fromYear={new Date().getFullYear() - 50}
                          toYear={new Date().getFullYear()}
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
                          fromYear={new Date().getFullYear()}
                          toYear={new Date().getFullYear() + 50}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-2">
                <Button type="button" variant="outline" asChild className="w-full sm:w-auto">
                  <Link href={license ? `/licenses/${license.id}` : `/company/${companyId}`}>Cancelar</Link>
                </Button>
                <Button type="submit" className="w-full sm:w-20 cursor-pointer" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : mode === "create" ? "Criar" : "Editar"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
