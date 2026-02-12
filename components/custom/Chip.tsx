"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ChipProps {
    label: string
    selected?: boolean
    onClick?: () => void
    className?: string
}

export function Chip({ label, selected, onClick, className }: ChipProps) {
    return (
        <Badge
            variant={selected ? "default" : "outline"}
            className={cn(
                "cursor-pointer py-2 px-4 text-sm transition-all hover:scale-105 active:scale-95",
                selected ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
                className
            )}
            onClick={onClick}
        >
            {label}
        </Badge>
    )
}
