"use client"

import { Company } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Empresas</CardTitle>
        <Button asChild>
          <Link href="/company/new">
            <PlusCircle size={18} />
            Nova Empresa
          </Link>
        </Button>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>CNPJ</TableHead>
              <TableHead>Cidade</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {companies.map((company) => (
              <TableRow
                key={company.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleRowClick(company.id)}
              >
                <TableCell className="font-medium">{company.name}</TableCell>
                <TableCell>{company.cnpj}</TableCell>
                <TableCell>{company.city}</TableCell>
                <TableCell>{company.state}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {companies.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Nenhuma empresa encontrada.
          </div>
        )}
      </CardContent>
    </Card>
  )
}