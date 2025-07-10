import { BrazilState } from "@/enums/BrazilState"

export interface Company {
  id: number
  name: string
  cnpj: string
  cep: string
  street: string
  number: string
  city: string
  state: BrazilState
  district: string
  complement?: string
}

export interface License {
  id: number
  companyId: number
  number: string
  agency: string
  issuedAt: string
  expiresAt: string
}

export interface CompanyWithLicenses extends Company {
  licenses: License[]
}