import { createServerSupabaseClient } from "@/lib/supabase-server"
import { getUsageInsights } from "@/app/actions/settings"
import { SettingsClient } from "./SettingsClient"

export default async function SettingsPage() {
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
        .select("goals, interests, notification_time")
        .eq("id", user.id)
        .single()

    // Check premium status
    const { data: premium } = await supabase
        .from("premiums")
        .select("subscription_status")
        .eq("user_id", user.id)
        .single()

    const isPremium = premium?.subscription_status === "active"

    // Get usage insights
    const usageInsights = await getUsageInsights()

    return (
        <SettingsClient
            userEmail={user.email || ""}
            goals={profile?.goals || []}
            interests={profile?.interests || []}
            notificationTime={profile?.notification_time || "09:00"}
            isPremium={isPremium}
            usageInsights={usageInsights}
        />
    )
}
