"use client"

import * as React from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger
} from "@/components/ui/select"
import { useState, useEffect } from "react"

export function ThemeToggle() {
    const [mounted, setMounted] = useState(false)
    const { theme, setTheme } = useTheme()

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return (
            <div className="flex flex-col items-end">
                <h3 className="text-sm font-medium mb-2">Tema</h3>
                <Select disabled>
                    <SelectTrigger className="w-[130px]">
                        <div className="flex items-center gap-2">
                            <Monitor size={18} />
                            <span>Sistema</span>
                        </div>
                    </SelectTrigger>
                </Select>
            </div>
        )
    }

    const getThemeIcon = () => {
        switch (theme) {
            case "light":
                return <Sun size={18} />
            case "dark":
                return <Moon size={18} />
            default:
                return <Monitor size={18} />
        }
    }

    const getThemeLabel = () => {
        switch (theme) {
            case "light":
                return "Claro"
            case "dark":
                return "Escuro"
            default:
                return "Sistema"
        }
    }

    return (
        <div className="flex flex-col items-end">
            <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger className="w-[130px]">
                    <div className="flex items-center gap-2">
                        {getThemeIcon()}
                        <span>{getThemeLabel()}</span>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="light">
                        <div className="flex items-center gap-2">
                            <Sun size={18} />
                            Claro
                        </div>
                    </SelectItem>
                    <SelectItem value="dark">
                        <div className="flex items-center gap-2">
                            <Moon size={18} />
                            Escuro
                        </div>
                    </SelectItem>
                    <SelectItem value="system">
                        <div className="flex items-center gap-2">
                            <Monitor size={18} />
                            Sistema
                        </div>
                    </SelectItem>
                </SelectContent>
            </Select>
        </div>
    )
}
