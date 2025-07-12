"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { companies } from "@/db/schema/companies"
import { companySchema } from "@/lib/schemas"
import { eq, and, ne } from "drizzle-orm"
import { ZodError } from "zod"

/**
 * Creates a new company record in the database using the provided form data.
 *
 * - Extracts company details from the `FormData` object.
 * - Validates the extracted data against the `companySchema`.
 * - Checks for existing companies with the same CNPJ to prevent duplicates.
 * - Inserts the new company into the database within a transaction.
 * - Revalidates relevant cache paths after successful creation.
 *
 * @param formData - The `FormData` object containing company information.
 * @returns An object indicating success or failure, with the newly created company data on success,
 *          or error details on failure.
 */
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

      // Insert new company
      const [inserted] = await tx
        .insert(companies)
        .values(validatedData)
        .$returningId()

      // Fetch the newly created company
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

    return {
      success: true,
      data: result
    }
  } catch (error) {
    // Schema validation error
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

/**
 * Updates a company record in the database with the provided form data.
 *
 * - Extracts and validates data from the given `FormData` using `companySchema`.
 * - Checks if the company exists and if the CNPJ is unique (excluding the current company).
 * - Updates the company record and returns the updated company data.
 * - Revalidates relevant cache paths.
 *
 * @param id - The ID of the company to update.
 * @param formData - The form data containing updated company fields.
 * @returns An object indicating success or failure, with the updated company data or error details.
 */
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

      // Update company
      await tx
        .update(companies)
        .set(validatedData)
        .where(eq(companies.id, id))
        .limit(1)

      // Fetch the updated company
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

    return {
      success: true,
      data: result
    }
  } catch (error) {
    // Schema validation error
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

/**
 * Deletes a company by its ID.
 *
 * Attempts to delete the company from the database. If the company does not exist,
 * returns an error message. On successful deletion, revalidates relevant cache paths.
 *
 * @param id - The unique identifier of the company to delete.
 * @returns An object indicating success or failure, and an error message if applicable.
 */
export async function deleteCompany(id: number) {
  try {
    // Delete company / check if it exists
    const result = await db.delete(companies).where(eq(companies.id, id)).limit(1)

    // Check if the delete was successful, if not, meaning the company was not found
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