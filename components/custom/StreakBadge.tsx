"use client"

import { RadialBarChart, RadialBar, PolarAngleAxis } from "recharts"

interface StreakBadgeProps {
    streak: number
    maxStreak?: number
}

export function StreakBadge({ streak, maxStreak = 30 }: StreakBadgeProps) {
    const data = [{ value: Math.min(streak, maxStreak), fill: "#6366f1" }]
    const percentage = (Math.min(streak, maxStreak) / maxStreak) * 100

    return (
        <div className="relative w-32 h-32">
            <RadialBarChart
                width={128}
                height={128}
                cx={64}
                cy={64}
                innerRadius={48}
                outerRadius={58}
                barSize={10}
                data={data}
                startAngle={90}
                endAngle={-270}
            >
                <PolarAngleAxis
                    type="number"
                    domain={[0, maxStreak]}
                    angleAxisId={0}
                    tick={false}
                />
                <RadialBar
                    background
                    dataKey="value"
                    cornerRadius={10}
                    fill="#6366f1"
                />
            </RadialBarChart>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-primary">{streak}</span>
                <span className="text-xs text-muted-foreground">day streak</span>
            </div>
        </div>
    )
}
