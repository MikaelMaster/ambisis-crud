"use server"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home } from "lucide-react"

export default async function NotFound() {
    return (
        <div className="min-h-screen flex flex-col">
            <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-md mx-auto">
                    <div className="text-6xl sm:text-8xl md:text-9xl font-bold text-primary/20 mb-4">
                        404
                    </div>

                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">
                        Ops, página não encontrada...
                    </h1>
                    <p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-8 leading-relaxed">
                        Você parece estar perdido. A página que você está procurando não existe ou foi movida.
                    </p>

                    <Button asChild size="lg" className="gap-2">
                        <Link href="/">
                            <Home className="w-4 h-4" />
                            Voltar ao Início
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}