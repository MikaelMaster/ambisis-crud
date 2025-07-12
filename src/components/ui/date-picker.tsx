"use client"

import * as React from "react"
import { useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
    date?: Date
    onDateChange?: (date: Date | undefined) => void
    placeholder?: string
    fromYear?: number
    toYear?: number
    fromDate?: Date
    toDate?: Date
}

export function DatePicker({
    date,
    onDateChange,
    placeholder = "Selecione uma data",
    fromYear,
    toYear,
    fromDate,
    toDate
}: DatePickerProps) {
    const [open, setOpen] = useState(false)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className="w-full justify-between font-normal"
                >
                    {date ? new Date(date).toLocaleDateString('pt-BR') : placeholder}
                    <ChevronDownIcon className="h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                <Calendar
                    mode="single"
                    selected={date}
                    captionLayout="dropdown"
                    fromYear={fromYear}
                    toYear={toYear}
                    fromDate={fromDate}
                    toDate={toDate}
                    onSelect={(selectedDate) => {
                        onDateChange?.(selectedDate)
                        setOpen(false)
                    }}
                />
            </PopoverContent>
        </Popover>
    )
}