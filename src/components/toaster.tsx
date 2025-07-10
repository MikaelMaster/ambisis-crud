"use client"

import { Toaster as Sonner } from "sonner"
import { useTheme } from "next-themes"

export function Toaster() {
  const { theme } = useTheme()

  return (
    <Sonner
      position="bottom-right"
      theme={theme as "light" | "dark" | "system" | undefined}
    />
  )
}