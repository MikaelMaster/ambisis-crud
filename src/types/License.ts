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