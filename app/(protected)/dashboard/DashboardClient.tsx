"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StreakBadge } from "@/components/custom/StreakBadge"
import { ActionCard } from "@/components/custom/ActionCard"
import { ReflectionTextarea } from "@/components/custom/ReflectionTextarea"
import { StreakChart } from "@/components/custom/StreakChart"
import { DailyCapBadge } from "@/components/custom/DailyCapBadge"
import { UpgradeCTAModal } from "@/components/custom/UpgradeCTAModal"
import { markDone } from "@/app/actions/dashboard"
import { useRouter } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"
import { useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

interface DashboardClientProps {
    greeting: string
    userName: string
    streak: number
    dailyAction: {
        id: number
        action_text: string
        completed_at: string | null
    } | null
    streakData: Array<{ date: string; completed: number }>
    usageInfo: {
        isPremium: boolean
        completedToday: number
        canComplete: boolean
    }
}

export function DashboardClient({
    greeting,
    userName,
    streak,
    dailyAction,
    streakData,
    usageInfo,
}: DashboardClientProps) {
    const router = useRouter()
    const { toast } = useToast()
    const [reflection, setReflection] = useState("")
    const [saveToVault, setSaveToVault] = useState(false)
    const [showUpgradeModal, setShowUpgradeModal] = useState(false)
    const [optimisticStreak, setOptimisticStreak] = useState(streak)
    const [isCompleting, setIsCompleting] = useState(false)
    const [currentAction, setCurrentAction] = useState(dailyAction)

    useEffect(() => {
        const redoActionText = localStorage.getItem("redoAction")
        if (redoActionText && !dailyAction?.completed_at) {
            setCurrentAction(prev => prev ? {
                ...prev,
                action_text: redoActionText,
                id: prev.id // Reuse current ID to allow marking as done
            } : null)

            localStorage.removeItem("redoAction")
            toast({
                title: "Action Loaded",
                description: "Ready to re-do this action from your Vault!",
            })
        }
    }, [dailyAction, toast])

    const handleComplete = async () => {
        if (!currentAction) return

        // Check usage cap
        if (!usageInfo.canComplete) {
            setShowUpgradeModal(true)
            return
        }

        setIsCompleting(true)

        // Optimistic update
        setOptimisticStreak(optimisticStreak + 1)

        try {
            const result = await markDone(currentAction.id, reflection, saveToVault)
            setOptimisticStreak(result.streak)

            // Refresh page data
            router.refresh()
        } catch (error) {
            console.error("Error completing action:", error)
            // Revert optimistic update
            setOptimisticStreak(streak)
        } finally {
            setIsCompleting(false)
        }
    }

    const handleReflectionSave = async (value: string, vault: boolean) => {
        // Auto-save logic (could be debounced in production)
        setReflection(value)
        setSaveToVault(vault)
    }

    return (
        <div className="min-h-screen bg-secondary/30 p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold">
                            {greeting}, {userName}! 👋
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Your daily micro-action is ready.
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <StreakBadge streak={optimisticStreak} />
                        <DailyCapBadge
                            completedToday={usageInfo.completedToday}
                            isPremium={usageInfo.isPremium}
                        />
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Action Card */}
                    <div className="lg:col-span-2 space-y-6">
                        {currentAction ? (
                            <>
                                <ActionCard
                                    title="Today's Action"
                                    content={currentAction.action_text}
                                    onComplete={handleComplete}
                                    isCompleted={!!currentAction.completed_at}
                                />

                                {!currentAction.completed_at && (
                                    <Card>
                                        <CardContent className="pt-6">
                                            <ReflectionTextarea
                                                value={reflection}
                                                onChange={setReflection}
                                                onSave={handleReflectionSave}
                                                saveToVault={saveToVault}
                                                onVaultChange={setSaveToVault}
                                            />
                                        </CardContent>
                                    </Card>
                                )}

                                {currentAction.completed_at && (
                                    <Card className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-2 border-indigo-200 dark:border-indigo-800">
                                        <CardHeader>
                                            <CardTitle className="text-center">
                                                🎉 Action Completed!
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="text-center">
                                            <p className="text-muted-foreground">
                                                Tomorrow&apos;s action will unlock at midnight. Keep the streak going!
                                            </p>
                                        </CardContent>
                                    </Card>
                                )}
                            </>
                        ) : (
                            <Card>
                                <CardHeader>
                                    <Skeleton className="h-6 w-48" />
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-3/4" />
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <StreakChart data={streakData} />

                        {/* Tips Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">💡 Tips</CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground space-y-2">
                                <p>• Complete actions early in the day</p>
                                <p>• Reflect honestly for better recommendations</p>
                                <p>• Build your streak for compound growth</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Upgrade Modal */}
            <UpgradeCTAModal open={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />
        </div>
    )
}
