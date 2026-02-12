"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { Clock, MessageSquare } from "lucide-react"

interface UsageInsightsProps {
    totalActions: number
    estimatedMinutes: number
    recentReflections: Array<{ date: string; reflection: string }>
}

export function UsageInsights({ totalActions, estimatedMinutes, recentReflections }: UsageInsightsProps) {
    const data = [
        { name: "Actions Completed", value: totalActions, color: "#6366f1" },
        { name: "Remaining", value: Math.max(0, 30 - totalActions), color: "#e5e7eb" },
    ]

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary/50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">Time Invested</span>
                    </div>
                    <p className="text-2xl font-bold">{estimatedMinutes} min</p>
                </div>
                <div className="bg-secondary/50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <MessageSquare className="w-4 h-4" />
                        <span className="text-xs">Total Actions</span>
                    </div>
                    <p className="text-2xl font-bold">{totalActions}</p>
                </div>
            </div>

            {/* Pie Chart */}
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Recent Reflections */}
            {recentReflections.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-semibold">Recent Reflections</h4>
                    <div className="space-y-2">
                        {recentReflections.map((item, idx) => (
                            <div key={idx} className="bg-secondary/30 p-3 rounded-md">
                                <p className="text-xs text-muted-foreground mb-1">{item.date}</p>
                                <p className="text-sm italic line-clamp-2">{item.reflection}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
