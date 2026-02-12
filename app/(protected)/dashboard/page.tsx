import { fetchDailyAction, getStreakData, checkDailyUsage } from "@/app/actions/dashboard"
import { DashboardClient } from "./DashboardClient"
import { createServerSupabaseClient } from "@/lib/supabase-server"

export default async function DashboardPage() {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return null
    }

    // Fetch user profile
    const { data: profile } = await supabase
        .from("profiles")
        .select("streak_count, goals, interests")
        .eq("id", user.id)
        .single()

    // Fetch daily action
    const dailyAction = await fetchDailyAction()

    // Fetch streak data
    const streakData = await getStreakData()

    // Check usage
    const usageInfo = await checkDailyUsage()

    const greeting = getGreeting()

    return (
        <DashboardClient
            greeting={greeting}
            userName={user.email?.split("@")[0] || "there"}
            streak={profile?.streak_count || 0}
            dailyAction={dailyAction}
            streakData={streakData}
            usageInfo={usageInfo}
        />
    )
}

function getGreeting(): string {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
}
