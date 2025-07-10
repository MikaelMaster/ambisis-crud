import z from "zod"
import { BrazilState } from "../enums/BrazilState"

// Função para validar CNPJ
const validateCNPJ = (cnpj: string): boolean => {
    // Remove formatação
    const cleanCNPJ = cnpj.replace(/[^\d]/g, '')

    // Verifica se tem 14 dígitos
    if (cleanCNPJ.length !== 14) return false

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1+$/.test(cleanCNPJ)) return false

    // Validação do primeiro dígito verificador
    let sum = 0
    let weight = 5

    for (let i = 0; i < 12; i++) {
        sum += parseInt(cleanCNPJ[i]) * weight
        weight = weight === 2 ? 9 : weight - 1
    }

    let remainder = sum % 11
    const firstDigit = remainder < 2 ? 0 : 11 - remainder

    if (parseInt(cleanCNPJ[12]) !== firstDigit) return false

    // Validação do segundo dígito verificador
    sum = 0
    weight = 6

    for (let i = 0; i < 13; i++) {
        sum += parseInt(cleanCNPJ[i]) * weight
        weight = weight === 2 ? 9 : weight - 1
    }

    remainder = sum % 11
    const secondDigit = remainder < 2 ? 0 : 11 - remainder

    return parseInt(cleanCNPJ[13]) === secondDigit
}

export const companySchema = z.object({
    name: z.string()
        .min(3, 'Name must be at least 3 characters long')
        .max(100, 'Name must not exceed 100 characters'),
    cnpj: z.string()
        .length(18, 'CNPJ must be exactly 18 characters long')
        .regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'CNPJ must be in the format XX.XXX.XXX/XXXX-XX')
        .refine(validateCNPJ, 'Invalid CNPJ'),
    cep: z.string()
        .length(9, 'CEP must be exactly 9 characters long')
        .regex(/^\d{5}-\d{3}$/, 'CEP must be in the format XXXXX-XXX'),
    street: z.string()
        .min(3, 'Street must be at least 3 characters long')
        .max(100, 'Street must not exceed 100 characters'),
    number: z.string()
        .min(1, 'Number is required')
        .max(10, 'Number must not exceed 10 characters'),
    city: z.string()
        .min(3, 'City must be at least 3 characters long')
        .max(50, 'City must not exceed 50 characters'),
    state: z.enum(BrazilState),
    district: z.string()
        .min(3, 'District must be at least 3 characters long')
        .max(50, 'District must not exceed 50 characters'),
    complement: z
        .string()
        .max(50, 'Complement must not exceed 50 characters')
        .optional()
        .nullable()
})

export const licenseSchema = z.object({
    companyId: z.number().int().positive('Company ID must be a positive integer'),
    number: z.string()
        .min(1, 'License number is required')
        .max(50, 'License number must not exceed 50 characters'),
    agency: z.string()
        .min(3, 'Agency must be at least 3 characters long')
        .max(255, 'Agency must not exceed 255 characters'),
    issuedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Issued date must be in YYYY-MM-DD format'),
    expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expiration date must be in YYYY-MM-DD format')
})