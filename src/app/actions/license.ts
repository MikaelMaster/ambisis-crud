"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { licenses } from "@/db/schema/licenses"
import { companies } from "@/db/schema/companies"
import { licenseSchema } from "@/lib/schemas"
import { and, eq, ne } from "drizzle-orm"
import z, { ZodError } from "zod"

type FormData = z.infer<typeof licenseSchema>

/**
 * Creates a new license for a company.
 *
 * This function extracts license data from the provided `FormData`, validates it using `licenseSchema`,
 * checks if the company exists, and ensures there is no existing license with the same number for the company.
 * If all checks pass, it inserts the new license into the database within a transaction and returns the newly created license.
 * Cache is revalidated for relevant paths after creation.
 *
 * @param data - The form data containing license information.
 * @returns An object indicating success or failure. On success, returns the newly created license data.
 *          On failure, returns an error message and, if validation fails, details about the issues.
 */
export async function createLicense(data: FormData) {
  try {
    // Validate data
    const validatedData = licenseSchema.parse(data)

    const result = await db.transaction(async (tx) => {
      // Check if the company exists
      const company = await tx
        .select({ id: companies.id })
        .from(companies)
        .where(eq(companies.id, validatedData.companyId))
        .limit(1)
      if (company.length === 0) {
        throw new Error("Empresa não encontrada.")
      }

      // Checks if there's a license with the same number for the company
      const existingLicense = await tx
        .select({ id: licenses.id })
        .from(licenses)
        .where(and(
          eq(licenses.companyId, validatedData.companyId),
          eq(licenses.number, validatedData.number)
        ))
        .limit(1)
      if (existingLicense.length > 0) {
        throw new Error("Já existe uma licença com este número para esta empresa.")
      }

      const [inserted] = await tx
        .insert(licenses)
        .values(validatedData)
        .$returningId()

      const [newLicense] = await tx
        .select()
        .from(licenses)
        .where(eq(licenses.id, inserted.id))
        .limit(1)

      return newLicense
    })

    // Revalidate cache
    revalidatePath("/")
    revalidatePath(`/company/${validatedData.companyId}`)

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
 * Updates an existing license record in the database.
 *
 * This function extracts license data from the provided `FormData`, validates it using `licenseSchema`,
 * checks for duplicate license numbers within the same company (excluding the current license),
 * and updates the license if all checks pass. It also revalidates relevant cache paths after the update.
 *
 * @param id - The unique identifier of the license to update.
 * @param data - The form data containing updated license fields.
 * @returns An object indicating success or failure. On success, returns the updated license data.
 *          On failure, returns an error message and, if validation fails, details about the issues.
 */
export async function updateLicense(id: number, data: FormData) {
  try {
    // Validate data
    const validatedData = licenseSchema.parse(data)

    const result = await db.transaction(async (tx) => {
      // Check if license exists
      const existing = await tx
        .select({ id: licenses.id })
        .from(licenses)
        .where(eq(licenses.id, id))
        .limit(1)
      if (existing.length === 0) {
        throw new Error("Licença não encontrada.")
      }

      // Checks if there's a license with the same number for the company
      const existingLicense = await tx
        .select({ id: licenses.id })
        .from(licenses)
        .where(and(
          eq(licenses.companyId, validatedData.companyId),
          eq(licenses.number, validatedData.number),
          ne(licenses.id, id) // Exclude current license from check
        ))
        .limit(1)
      if (existingLicense.length > 0) {
        throw new Error("Já existe uma licença com este número para esta empresa.")
      }

      // Update license
      await tx
        .update(licenses)
        .set(validatedData)
        .where(eq(licenses.id, id))
        .limit(1)

      // Fetch the updated license
      const [updatedLicense] = await tx
        .select()
        .from(licenses)
        .where(eq(licenses.id, id))
        .limit(1)

      return updatedLicense
    })

    // Revalidate cache
    revalidatePath("/")
    revalidatePath(`/company/${validatedData.companyId}`)
    revalidatePath(`/licenses/${id}`)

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
 * Deletes a license by its ID from the database.
 *
 * This function first retrieves the license to ensure it exists and to obtain its associated company ID.
 * If the license does not exist, it returns an error.
 * If the license exists, it deletes the license and checks if the deletion was successful.
 * After deletion, it triggers cache revalidation for relevant paths.
 *
 * @param id - The unique identifier of the license to delete.
 * @returns An object indicating the success or failure of the operation.
 *          On success, includes the company ID associated with the deleted license.
 *          On failure, includes an error message.
 */
export async function deleteLicense(id: number) {
  try {
    // Get license info before deleting for revalidation
    const [license] = await db
      .select({ companyId: licenses.companyId })
      .from(licenses)
      .where(eq(licenses.id, id))
      .limit(1)

    // Check if license exists - 1
    if (!license) {
      return { success: false, error: "Licença não encontrada." }
    }

    // Delete license
    const result = await db.delete(licenses).where(eq(licenses.id, id)).limit(1)

    // Check if the delete was successful - 2
    if (result[0].affectedRows === 0) {
      return { success: false, error: "Licença não encontrada." }
    }

    // Revalidate cache
    revalidatePath("/")
    revalidatePath(`/company/${license.companyId}`)
    revalidatePath("/licenses")

    return {
      success: true,
      companyId: license.companyId
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro interno do servidor."
    }
  }
}