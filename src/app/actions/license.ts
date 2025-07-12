"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { licenses } from "@/db/schema/licenses"
import { companies } from "@/db/schema/companies"
import { licenseSchema } from "@/lib/schemas"
import { and, eq, ne } from "drizzle-orm"
import { ZodError } from "zod"

export async function createLicense(formData: FormData) {
  try {
    // Extract data from FormData
    const data = {
      companyId: Number(formData.get("companyId")),
      number: formData.get("number") as string,
      agency: formData.get("agency") as string,
      issuedAt: formData.get("issuedAt") as string,
      expiresAt: formData.get("expiresAt") as string,
    }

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

      // Convert date strings to Date objects using explicit parsing to avoid timezone issues
      const [issuedYear, issuedMonth, issuedDay] = validatedData.issuedAt.split('-').map(Number);
      const [expiresYear, expiresMonth, expiresDay] = validatedData.expiresAt.split('-').map(Number);

      const licenseData = {
        ...validatedData,
        issuedAt: new Date(issuedYear, issuedMonth - 1, issuedDay), // Month is 0-indexed
        expiresAt: new Date(expiresYear, expiresMonth - 1, expiresDay)
      }

      const [inserted] = await tx
        .insert(licenses)
        .values(licenseData)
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
    // revalidatePath(`/licenses/${result.id}`) // Useless in create context.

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

export async function updateLicense(id: number, formData: FormData) {
  try {
    // Extract data from FormData
    const data = {
      companyId: Number(formData.get("companyId")),
      number: formData.get("number") as string,
      agency: formData.get("agency") as string,
      issuedAt: formData.get("issuedAt") as string,
      expiresAt: formData.get("expiresAt") as string
    }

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

      // Convert date strings to Date objects using explicit parsing to avoid timezone issues
      const [issuedYear, issuedMonth, issuedDay] = validatedData.issuedAt.split('-').map(Number);
      const [expiresYear, expiresMonth, expiresDay] = validatedData.expiresAt.split('-').map(Number);

      const licenseData = {
        ...validatedData,
        issuedAt: new Date(issuedYear, issuedMonth - 1, issuedDay), // Month is 0-indexed
        expiresAt: new Date(expiresYear, expiresMonth - 1, expiresDay)
      }

      console.log("Updating license with data:", licenseData)

      await tx
        .update(licenses)
        .set(licenseData)
        .where(eq(licenses.id, id))
        .limit(1)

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

export async function deleteLicense(id: number) {
  try {
    // Get license info before deleting for revalidation
    const [license] = await db
      .select({ companyId: licenses.companyId })
      .from(licenses)
      .where(eq(licenses.id, id))
      .limit(1)

    if (!license) {
      return { success: false, error: "Licença não encontrada." }
    }

    const result = await db.delete(licenses).where(eq(licenses.id, id)).limit(1)

    if (result[0].affectedRows === 0) {
      return { success: false, error: "Licença não encontrada." }
    }

    // Revalidate cache
    revalidatePath("/")
    revalidatePath(`/company/${license.companyId}`)
    revalidatePath("/licenses")

    return { success: true, companyId: license.companyId }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro interno do servidor."
    }
  }
}
