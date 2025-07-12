import z from "zod"
import { BrazilState } from "../enums/BrazilState"

// Simple function to validate a Brazilian CNPJ.
const validateCNPJ = (cnpj: string): boolean => {
    // Removes the formatting characters.
    const cleanCNPJ = cnpj.replace(/[^\d]/g, '')

    // Verifies if the CNPJ has 14 digits.
    if (cleanCNPJ.length !== 14) return false

    // Checks if the CNPJ is a sequence of the same digit (e.g., 11111111111111).
    if (/^(\d)\1+$/.test(cleanCNPJ)) return false

    // First verification digit validation.
    let sum = 0
    let weight = 5

    for (let i = 0; i < 12; i++) {
        sum += parseInt(cleanCNPJ[i]) * weight
        weight = weight === 2 ? 9 : weight - 1
    }

    let remainder = sum % 11
    const firstDigit = remainder < 2 ? 0 : 11 - remainder

    if (parseInt(cleanCNPJ[12]) !== firstDigit) return false

    // Second verification digit validation.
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

// Schema for validating a company.
export const companySchema = z.object({
    name: z.string('O nome da empresa é obrigatório.')
        .min(3, 'O nome deve ter pelo menos 3 caracteres.')
        .max(100, 'O nome não deve exceder 100 caracteres.'),
    cnpj: z.string('O CNPJ é obrigatório.')
        .length(18, 'O CNPJ deve ter exatamente 18 caracteres.')
        .regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'O CNPJ deve estar no formato XX.XXX.XXX/XXXX-XX.')
        .refine(validateCNPJ, 'CNPJ inválido.'),
    cep: z.string('O CEP é obrigatório.')
        .length(9, 'O CEP deve ter exatamente 9 caracteres.')
        .regex(/^\d{5}-\d{3}$/, 'O CEP deve estar no formato XXXXX-XXX.'),
    street: z.string('O nome da rua é obrigatório.')
        .min(3, 'A rua deve ter pelo menos 3 caracteres.')
        .max(100, 'A rua não deve exceder 100 caracteres.'),
    number: z.string('O número é obrigatório.')
        .min(1, 'O número é obrigatório.')
        .max(10, 'O número não deve exceder 10 caracteres.'),
    city: z.string('O nome da cidade é obrigatório.')
        .min(3, 'A cidade deve ter pelo menos 3 caracteres.')
        .max(50, 'A cidade não deve exceder 50 caracteres.'),
    state: z.enum(BrazilState),
    district: z.string('O bairro é obrigatório.')
        .min(3, 'O bairro deve ter pelo menos 3 caracteres.')
        .max(50, 'O bairro não deve exceder 50 caracteres.'),
    complement: z
        .string()
        .max(50, 'O complemento não deve exceder 50 caracteres.')
        .optional()
        .nullable()
})

// Schema for validating a license.
export const licenseSchema = z.object({
    companyId: z
        .number()
        .int()
        .positive('O ID da empresa deve ser um número inteiro positivo.'),
    number: z.string('O número da licença é obrigatório.')
        .min(1, 'O número da licença deve ter pelo menos 1 caractere.')
        .max(50, 'O número da licença não deve exceder 50 caracteres.'),
    agency: z.string('O órgão emissor é obrigatório.')
        .min(3, 'O órgão deve ter pelo menos 3 caracteres.')
        .max(255, 'O órgão não deve exceder 255 caracteres.'),
    issuedAt: z
        .string('Insira uma data.')
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Insira uma data válida.'),
    expiresAt: z
        .string('Insira uma data')
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Insira uma data válida.')
})