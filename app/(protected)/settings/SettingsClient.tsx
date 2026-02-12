"use client"

import { useState } from "react"
import { SettingsSection } from "@/components/custom/SettingsSection"
import { EditGoalsInterests } from "@/components/custom/EditGoalsInterests"
import { UsageInsights } from "@/components/custom/UsageInsights"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { createBrowserClient } from "@supabase/ssr"
import { useRouter } from "next/navigation"
import { updateProfile, exportUserData } from "@/app/actions/settings"
import { useToast } from "@/hooks/use-toast"
import { LogOut, Download, Crown, Moon, Sun } from "lucide-react"
import { useEffect } from "react"

interface SettingsClientProps {
    userEmail: string
    goals: string[]
    interests: string[]
    notificationTime: string
    isPremium: boolean
    usageInsights: {
        totalActions: number
        estimatedMinutes: number
        recentReflections: Array<{ date: string; reflection: string }>
    }
}

export function SettingsClient({
    userEmail,
    goals,
    interests,
    notificationTime,
    isPremium,
    usageInsights,
}: SettingsClientProps) {
    const router = useRouter()
    const { toast } = useToast()
    const [notificationsEnabled, setNotificationsEnabled] = useState(false)
    const [selectedTime, setSelectedTime] = useState(notificationTime)
    const [darkMode, setDarkMode] = useState(false)
    const [isUpgrading, setIsUpgrading] = useState(false)

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    useEffect(() => {
        // Check dark mode from localStorage
        const isDark = localStorage.getItem("darkMode") === "true"
        setDarkMode(isDark)
        if (isDark) {
            document.documentElement.classList.add("dark")
        }
    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/login")
    }

    const handleNotificationToggle = async (enabled: boolean) => {
        setNotificationsEnabled(enabled)
        // TODO: Implement Web Push subscription
        toast({
            title: enabled ? "Notifications Enabled" : "Notifications Disabled",
            description: "Web Push implementation coming soon.",
        })
    }

    const handleTimeChange = async (time: string) => {
        setSelectedTime(time)
        try {
            await updateProfile({ notificationTime: time })
            toast({
                title: "Time Updated",
                description: `Notification time set to ${time}`,
            })
        } catch (error) {
            console.error(error)
        }
    }

    const handleDarkModeToggle = (enabled: boolean) => {
        setDarkMode(enabled)
        localStorage.setItem("darkMode", enabled.toString())
        if (enabled) {
            document.documentElement.classList.add("dark")
        } else {
            document.documentElement.classList.remove("dark")
        }
    }

    const handleUpgrade = async () => {
        setIsUpgrading(true)
        try {
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
            })
            const { url } = await response.json()
            if (url) {
                window.location.href = url
            }
        } catch (error) {
            console.error(error)
            toast({
                title: "Error",
                description: "Failed to start checkout. Please try again.",
                variant: "destructive",
            })
        } finally {
            setIsUpgrading(false)
        }
    }

    const handleExport = async () => {
        try {
            const data = await exportUserData()
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `praxis-data-${new Date().toISOString().split("T")[0]}.json`
            a.click()
            URL.revokeObjectURL(url)

            toast({
                title: "Data Exported",
                description: "Your data has been downloaded.",
            })
        } catch (error) {
            console.error(error)
            toast({
                title: "Error",
                description: "Failed to export data.",
                variant: "destructive",
            })
        }
    }

    return (
        <div className="min-h-screen bg-secondary/30 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold">Settings</h1>
                    <p className="text-muted-foreground mt-2">{userEmail}</p>
                </div>

                {/* Profile */}
                <SettingsSection
                    title="Goals & Interests"
                    description="Customize your experience"
                >
                    <EditGoalsInterests initialGoals={goals} initialInterests={interests} />
                </SettingsSection>

                {/* Notifications */}
                <SettingsSection
                    title="Notifications"
                    description="Manage your daily reminders"
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="notifications">Enable Notifications</Label>
                            <Switch
                                id="notifications"
                                checked={notificationsEnabled}
                                onCheckedChange={handleNotificationToggle}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="time">Notification Time (Doha UTC+3)</Label>
                            <Input
                                id="time"
                                type="time"
                                value={selectedTime}
                                onChange={(e) => handleTimeChange(e.target.value)}
                            />
                        </div>
                    </div>
                </SettingsSection>

                {/* Usage Insights */}
                <SettingsSection
                    title="Usage Insights"
                    description="Your progress at a glance"
                >
                    <UsageInsights {...usageInsights} />
                </SettingsSection>

                {/* Premium */}
                {!isPremium && (
                    <SettingsSection
                        title="Premium"
                        description="Unlock unlimited actions"
                    >
                        <div className="space-y-4">
                            <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 p-6 rounded-lg border-2 border-indigo-200 dark:border-indigo-800">
                                <div className="flex items-center gap-2 mb-4">
                                    <Crown className="w-6 h-6 text-indigo-600" />
                                    <h3 className="text-xl font-bold">Go Premium</h3>
                                </div>
                                <ul className="space-y-2 mb-4 text-sm">
                                    <li>✓ Unlimited daily actions</li>
                                    <li>✓ Advanced insights</li>
                                    <li>✓ Priority support</li>
                                </ul>
                                <Button
                                    onClick={handleUpgrade}
                                    disabled={isUpgrading}
                                    className="w-full"
                                >
                                    {isUpgrading ? "Processing..." : "Upgrade to Unlimited"}
                                </Button>
                            </div>
                        </div>
                    </SettingsSection>
                )}

                {isPremium && (
                    <SettingsSection title="Premium" description="You're a premium member!">
                        <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 p-6 rounded-lg border-2 border-indigo-200 dark:border-indigo-800 text-center">
                            <Crown className="w-12 h-12 text-indigo-600 mx-auto mb-2" />
                            <p className="font-semibold">Premium Active</p>
                            <p className="text-sm text-muted-foreground">Enjoying unlimited actions!</p>
                        </div>
                    </SettingsSection>
                )}

                {/* Appearance */}
                <SettingsSection
                    title="Appearance"
                    description="Customize your theme"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                            <Label htmlFor="darkMode">Dark Mode</Label>
                        </div>
                        <Switch
                            id="darkMode"
                            checked={darkMode}
                            onCheckedChange={handleDarkModeToggle}
                        />
                    </div>
                </SettingsSection>

                {/* Data & Account */}
                <SettingsSection
                    title="Data & Account"
                    description="Manage your data and account"
                >
                    <div className="space-y-3">
                        <Button
                            variant="outline"
                            onClick={handleExport}
                            className="w-full justify-start"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export My Data (JSON)
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleLogout}
                            className="w-full justify-start"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </SettingsSection>
            </div>
        </div>
    )
}
