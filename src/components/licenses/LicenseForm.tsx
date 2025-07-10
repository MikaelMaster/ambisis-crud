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
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { api } from "@/services/api"
import { HttpStatusCode } from "axios"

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

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      const url = mode === "create" ? "/license" : `/license/${license?.id}`
      const method = mode === "create" ? "POST" : "PUT"

      const response = method === "POST" ? await api.post(url, data) : await api.put(url, data)

      if (response.status !== HttpStatusCode.Created && response.status !== HttpStatusCode.Ok) {
        const error = response.data
        throw new Error(error.error || "Erro ao salvar licença")
      }

      const result = response.data as License
      router.push(`/licenses/${result.id}`)
    } catch (error) {
      console.error("Erro ao salvar licença:", error)
      alert(error instanceof Error ? error.message : "Erro ao salvar licença")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/company/${companyId}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="issuedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data de Emissão</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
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
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" asChild>
                  <Link href={`/company/${companyId}`}>Cancelar</Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Salvando..." : mode === "create" ? "Criar" : "Salvar"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
