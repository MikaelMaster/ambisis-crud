"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { companies } from "@/db/schema/companies"
import { companySchema } from "@/lib/schemas"
import { eq, and, ne } from "drizzle-orm"
import { ZodError } from "zod"

export async function createCompany(formData: FormData) {
  try {
    // Extract data from FormData
    const data = {
      name: formData.get("name") as string,
      cnpj: formData.get("cnpj") as string,
      cep: formData.get("cep") as string,
      street: formData.get("street") as string,
      number: formData.get("number") as string,
      city: formData.get("city") as string,
      state: formData.get("state") as string,
      district: formData.get("district") as string,
      complement: formData.get("complement") as string || null
    }

    // Validate data
    const validatedData = companySchema.parse(data)

    const result = await db.transaction(async (tx) => {
      // Check if a company with the same CNPJ already exists
      const existing = await tx
        .select({ id: companies.id })
        .from(companies)
        .where(eq(companies.cnpj, validatedData.cnpj))
        .limit(1)
      
      if (existing.length > 0) {
        throw new Error("Já existe uma empresa com esse CNPJ.")
      }

      const [inserted] = await tx
        .insert(companies)
        .values(validatedData)
        .$returningId()

      const [newCompany] = await tx
        .select()
        .from(companies)
        .where(eq(companies.id, inserted.id))
        .limit(1)

      return newCompany
    })

    // Revalidate cache
    revalidatePath("/")
    revalidatePath("/company")

    return { success: true, data: result }
  } catch (error) {
    if (error instanceof ZodError) {
      return { 
        success: false, 
        error: "Dados inválidos.", 
        details: error.issues
      }
    }

    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro interno do servidor." 
    }
  }
}

export async function updateCompany(id: number, formData: FormData) {
  try {
    // Extract data from FormData
    const data = {
      name: formData.get("name") as string,
      cnpj: formData.get("cnpj") as string,
      cep: formData.get("cep") as string,
      street: formData.get("street") as string,
      number: formData.get("number") as string,
      city: formData.get("city") as string,
      state: formData.get("state") as string,
      district: formData.get("district") as string,
      complement: formData.get("complement") as string || null,
    }

    // Validate data
    const validatedData = companySchema.parse(data)

    const result = await db.transaction(async (tx) => {
      // Check if company exists
      const existing = await tx
        .select({ id: companies.id })
        .from(companies)
        .where(eq(companies.id, id))
        .limit(1)
      
      if (existing.length === 0) {
        throw new Error("Empresa não encontrada.")
      }

      // Check if a company with the same CNPJ already exists, excluding the current company
      const hasConflictingCNPJ = await tx
        .select({ id: companies.id })
        .from(companies)
        .where(and(eq(companies.cnpj, validatedData.cnpj), ne(companies.id, id)))
        .limit(1)
      
      if (hasConflictingCNPJ.length > 0) {
        throw new Error("Já existe uma empresa com esse CNPJ.")
      }

      await tx
        .update(companies)
        .set(validatedData)
        .where(eq(companies.id, id))
        .limit(1)

      const [updatedCompany] = await tx
        .select()
        .from(companies)
        .where(eq(companies.id, id))
        .limit(1)

      return updatedCompany
    })

    // Revalidate cache
    revalidatePath("/")
    revalidatePath("/company")
    revalidatePath(`/company/${id}`)

    return { success: true, data: result }
  } catch (error) {
    if (error instanceof ZodError) {
      return { 
        success: false, 
        error: "Dados inválidos.", 
        details: error.issues 
      }
    }

    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro interno do servidor." 
    }
  }
}

export async function deleteCompany(id: number) {
  try {
    const result = await db.delete(companies).where(eq(companies.id, id)).limit(1)
    
    if (result[0].affectedRows === 0) {
      return { success: false, error: "Empresa não encontrada." }
    }

    // Revalidate cache
    revalidatePath("/")
    revalidatePath("/company")
    
    return { success: true }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro interno do servidor." 
    }
  }
}
