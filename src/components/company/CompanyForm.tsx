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
  FormMessage
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { companySchema } from "@/lib/schemas"
import { BrazilState } from "@/enums/BrazilState"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import axios from "axios"
import { toast } from "sonner"
import { createCompany, updateCompany } from "@/app/actions/company"
import { Company } from "@/types/Company"

type FormData = z.infer<typeof companySchema>

interface CompanyFormProps {
  company?: Company
  mode: "create" | "edit"
}

interface ViaCepResponse {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  ibge: string
  gia: string
  ddd: string
  siafi: string
  erro?: boolean
}

export function CompanyForm({ company, mode }: CompanyFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingCep, setIsLoadingCep] = useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(companySchema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      name: company?.name || "",
      cnpj: company?.cnpj || "",
      cep: company?.cep || "",
      street: company?.street || "",
      number: company?.number || "",
      city: company?.city || "",
      state: company?.state || BrazilState.SC,
      district: company?.district || "",
      complement: company?.complement || null
    }
  })

  // Formatter to CEP - 00000-000
  const formatCEP = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 5) {
      return numbers
    }
    return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`
  }

  // Formatter to CNPJ - xx.xxx.xxx/xxxx-xx
  const formatCNPJ = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 2) {
      return numbers
    }
    if (numbers.length <= 5) {
      return `${numbers.slice(0, 2)}.${numbers.slice(2)}`
    }
    if (numbers.length <= 8) {
      return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`
    }
    if (numbers.length <= 12) {
      return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`
    }
    return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12, 14)}`
  }

  const fetchCepData = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '')
    if (cleanCep.length !== 8) return

    setIsLoadingCep(true)
    try {
      const response = await axios.get(`https://viacep.com.br/ws/${cleanCep}/json/`)
      const data: ViaCepResponse = response.data

      if (!data.erro) {
        form.setValue('street', data.logradouro)
        form.setValue('city', data.localidade)
        form.setValue('district', data.bairro)

        // Converts the state to the enum value
        const stateKey = data.uf as keyof typeof BrazilState
        if (BrazilState[stateKey]) {
          form.setValue('state', BrazilState[stateKey])
        }

        if (data.complemento) {
          form.setValue('complement', data.complemento)
        }
      }
    } catch {
      toast.error("Erro ao buscar CEP", {
        description: "Não foi possível buscar os dados do CEP. Verifique se o CEP está correto."
      })
    } finally {
      setIsLoadingCep(false)
    }
  }

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    try {
      let result
      if (mode === "create") {
        result = await createCompany(data)
      } else {
        result = await updateCompany(company!.id, data)
      }

      if (!result.success) {
        throw new Error(result.error)
      }

      toast.success(
        mode === "create" ? "Empresa criada" : "Empresa atualizada",
        {
          description: mode === "create"
            ? `A empresa "${result.data!.name}" foi criada com sucesso.`
            : `A empresa "${result.data!.name}" foi atualizada com sucesso.`
        }
      )

      router.push(`/company/${result.data!.id}`)
    } catch (error) {
      toast.error("Erro ao salvar empresa", {
        description: error instanceof Error ? error.message : "Ocorreu um erro inesperado ao salvar a empresa."
      })
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <Button variant="outline" size="sm" asChild className="w-fit">
          <Link href={company ? `/company/${company.id}` : "/"}>
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </Button>

        <h1 className="text-xl sm:text-2xl font-bold">
          {mode === "create" ? "Nova Empresa" : "Editar Empresa"}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {mode === "create" ? "Criar Nova Empresa" : "Editar Empresa"}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Razão Social</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Ex.: Ambisis Tecnologia LTDA" 
                        {...field}
                        onBlur={(e) => {
                          field.onBlur()
                          form.trigger("name")
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cnpj"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CNPJ</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="00.000.000/0000-00"
                        {...field}
                        onChange={(e) => {
                          const formatted = formatCNPJ(e.target.value)
                          field.onChange(formatted)
                        }}
                        onBlur={(e) => {
                          field.onBlur()
                          form.trigger("cnpj")
                        }}
                        maxLength={18}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border-t pt-4 mt-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-4">Endereço</h3>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FormField
                      control={form.control}
                      name="cep"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CEP</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                placeholder="00000-000"
                                {...field}
                                onChange={(e) => {
                                  const formatted = formatCEP(e.target.value)
                                  field.onChange(formatted)
                                  if (formatted.length === 9) {
                                    fetchCepData(formatted)
                                  }
                                }}
                                onBlur={(e) => {
                                  field.onBlur()
                                  form.trigger("cep")
                                }}
                                maxLength={9}
                                disabled={isLoadingCep}
                              />
                              {isLoadingCep && (
                                <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estado</FormLabel>
                          <Select 
                            onValueChange={(value) => {
                              field.onChange(value)
                              form.trigger("state")
                            }} 
                            value={field.value} 
                            disabled={isLoadingCep}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o estado" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.values(BrazilState).map((state) => (
                                <SelectItem key={state} value={state}>
                                  {state}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cidade</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ex.: Blumenau"
                              {...field}
                              onBlur={(e) => {
                                field.onBlur()
                                form.trigger("city")
                              }}
                              disabled={isLoadingCep}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="district"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bairro</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ex.: Centro"
                              {...field}
                              onBlur={(e) => {
                                field.onBlur()
                                form.trigger("district")
                              }}
                              disabled={isLoadingCep}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="street"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rua</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ex.: XV de Novembro"
                              {...field}
                              onBlur={(e) => {
                                field.onBlur()
                                form.trigger("street")
                              }}
                              disabled={isLoadingCep}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="number"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Número</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="123"
                              {...field}
                              onBlur={(e) => {
                                field.onBlur()
                                form.trigger("number")
                              }}
                              disabled={isLoadingCep}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="complement"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Complemento (opcional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ex.: Sala 101, Bloco B"
                              {...field}
                              value={field.value ?? ""}
                              onBlur={(e) => {
                                field.onBlur()
                                form.trigger("complement")
                              }}
                              disabled={isLoadingCep}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-2">
                <Button type="button" variant="outline" asChild className="w-full sm:w-auto">
                  <Link href={company ? `/company/${company.id}` : "/"}>Cancelar</Link>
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