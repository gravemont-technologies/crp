"use client"

import { Badge } from "@/components/ui/badge"
import { Sparkles } from "lucide-react"

interface DailyCapBadgeProps {
    completedToday: number
    isPremium: boolean
}

export function DailyCapBadge({ completedToday, isPremium }: DailyCapBadgeProps) {
    if (isPremium) {
        return (
            <Badge variant="default" className="bg-gradient-to-r from-indigo-500 to-purple-500">
                <Sparkles className="w-3 h-3 mr-1" />
                Unlimited
            </Badge>
        )
    }

    return (
        <Badge variant={completedToday >= 1 ? "secondary" : "outline"}>
            {completedToday}/1 today
        </Badge>
    )
}
