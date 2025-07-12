import { BrazilState } from "@/enums/BrazilState"

/**
 * Represents a company entity with identification and address details.
 *
 * @property id - Unique identifier for the company.
 * @property name - Name of the company.
 * @property cnpj - Brazilian company registration number (CNPJ).
 * @property cep - Postal code (CEP) of the company's address.
 * @property street - Street name of the company's address.
 * @property number - Street number of the company's address.
 * @property city - City where the company is located.
 * @property state - State where the company is located (BrazilState).
 * @property district - District or neighborhood of the company's address.
 * @property complement - Optional additional address information.
 */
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

/**
 * Represents a license issued to a company.
 *
 * @property id - Unique identifier for the license.
 * @property companyId - Identifier of the company associated with the license.
 * @property number - License number.
 * @property agency - Name of the issuing agency.
 * @property issuedAt - Date when the license was issued.
 * @property expiresAt - Date when the license expires.
 */
export interface License {
  id: number
  companyId: number
  number: string
  agency: string
  issuedAt: Date
  expiresAt: Date
}