import z from "zod";
import { BrazilState } from "../enums/BrazilState";

export const companySchema = z.object({
    name: z.string()
        .min(3, 'Name must be at least 3 characters long')
        .max(100, 'Name must not exceed 100 characters'),
    cnpj: z.string()
        .length(18, 'CNPJ must be exactly 18 characters long')
        .regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'CNPJ must be in the format XX.XXX.XXX/XXXX-XX'),
    cep: z.string()
        .length(9, 'CEP must be exactly 9 characters long')
        .regex(/^\d{5}-\d{3}$/, 'CEP must be in the format XXXXX-XXX'),
    city: z.string()
        .min(3, 'City must be at least 3 characters long')
        .max(50, 'City must not exceed 50 characters'),
    state: z.enum(BrazilState),
    district: z.string()
        .min(3, 'District must be at least 3 characters long')
        .max(50, 'District must not exceed 50 characters'),
    complement: z.string().max(50, 'Complement must not exceed 50 characters').optional()
})