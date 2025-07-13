import z from "zod"
import { BrazilState } from "../enums/BrazilState"

/**
 * Validates a Brazilian CNPJ (Cadastro Nacional da Pessoa Jurídica) number.
 *
 * This function checks if the provided CNPJ string is properly formatted,
 * contains 14 digits, is not a sequence of the same digit, and passes both
 * verification digit checks according to official CNPJ validation rules.
 *
 * @param cnpj - The CNPJ number as a string, which may include formatting characters.
 * @returns `true` if the CNPJ is valid, `false` otherwise.
 */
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

/**
 * Schema definition for a company using Zod.
 *
 * Fields:
 * - `name`: Company name. Required, 3-100 characters.
 * - `cnpj`: Brazilian CNPJ. Required, exactly 18 characters, must match format `XX.XXX.XXX/XXXX-XX` and pass custom validation.
 * - `cep`: Brazilian postal code (CEP). Required, exactly 9 characters, must match format `XXXXX-XXX`.
 * - `street`: Street name. Required, 3-100 characters.
 * - `number`: Street number. Required, 1-10 characters. Must be numeric, no letters allowed.
 * - `city`: City name. Required, 3-50 characters.
 * - `state`: Brazilian state. Must be one of the values in `BrazilState`.
 * - `district`: District/Bairro. Required, 3-50 characters.
 * - `complement`: Address complement. Optional, up to 50 characters, can be null.
 *
 * All fields include custom error messages in Portuguese.
 */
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
    number: z
        .string('O número é obrigatório.')
        .min(1, 'O número deve ter pelo menos 1 caractere.')
        .max(10, 'O número não deve exceder 10 caracteres.')
        .regex(/^\d+$/, 'O número não deve conter letras. Use o Complemento se necessário.'),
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

/**
 * Schema for validating license information.
 *
 * Fields:
 * - `companyId`: Positive integer representing the company ID.
 * - `number`: String (1-50 chars) representing the license number.
 * - `agency`: String (3-255 chars) representing the issuing agency.
 * - `issuedAt`: Date representing when the license was issued.
 * - `expiresAt`: Date representing when the license expires.
 *
 * All fields are required and have custom validation messages.
 */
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
    issuedAt: z.date('Insira uma data de emissão.'),
    expiresAt: z.date('Insira uma data de expiração.')
})