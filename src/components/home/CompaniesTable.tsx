"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { Company } from "@/types/Company"
import { PlusCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface CompaniesTableProps {
  companies: Company[]
}

export function CompaniesTable({ companies }: CompaniesTableProps) {
  const router = useRouter()

  const handleRowClick = (id: number) => {
    router.push(`/company/${id}`)
  }

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <CardTitle className="text-lg sm:text-xl">Empresas</CardTitle>
        <Button asChild size="sm" className="w-full sm:w-auto">
          <Link href="/company/new">
            <PlusCircle size={16} />
            <span>Nova Empresa</span>
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="p-0 sm:p-6">
        {/* Mobile view - Cards */}
        <div className="block sm:hidden">
          {companies.map((company) => (
            <div
              key={company.id}
              className="border-b last:border-b-0 p-4 cursor-pointer hover:bg-muted/50"
              onClick={() => handleRowClick(company.id)}
            >
              <div className="font-medium text-sm mb-1">{company.name}</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>CNPJ: {company.cnpj}</div>
                <div>{company.city}, {company.state}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop view - Table */}
        <div className="hidden sm:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden md:table-cell">CNPJ</TableHead>
                <TableHead>Cidade</TableHead>
                <TableHead className="hidden lg:table-cell">Estado</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {companies.map((company) => (
                <TableRow
                  key={company.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleRowClick(company.id)}
                >
                  <TableCell className="font-medium">
                    <div>{company.name}</div>
                    <div className="md:hidden text-xs text-muted-foreground mt-1">
                      {company.cnpj}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{company.cnpj}</TableCell>
                  <TableCell>
                    <div>{company.city}</div>
                    <div className="lg:hidden text-xs text-muted-foreground">
                      {company.state}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{company.state}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {companies.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            Nenhuma empresa encontrada.
          </div>
        )}
      </CardContent>
    </Card>
  )
}