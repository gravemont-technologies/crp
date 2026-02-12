"use server"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export interface DailyAction {
    id: number
    action_text: string
    completed_at: string | null
    created_at: string
    reflection?: string | null
    saved_to_vault?: boolean
}

export async function fetchDailyAction(): Promise<DailyAction | null> {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // Check for today's action
    const today = new Date().toISOString().split("T")[0]

    const { data: existingAction, error: fetchError } = await supabase
        .from("action_logs")
        .select("*")
        .eq("user_id", user.id)
        .gte("created_at", `${today}T00:00:00`)
        .lte("created_at", `${today}T23:59:59`)
        .order("created_at", { ascending: false })
        .limit(1)
        .single()

    if (existingAction && !fetchError) {
        return existingAction as DailyAction
    }

    // No action for today, generate one
    try {
        // Fetch user profile for goals
        const { data: profile } = await supabase
            .from("profiles")
            .select("goals, interests")
            .eq("id", user.id)
            .single()

        // Fetch last 2 reflections
        const { data: reflections } = await supabase
            .from("action_logs")
            .select("reflection")
            .eq("user_id", user.id)
            .not("reflection", "is", null)
            .order("completed_at", { ascending: false })
            .limit(2)

        // Call API route to generate action
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/generate-action`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: user.id,
                goals: profile?.goals || [],
                interests: profile?.interests || [],
                reflections: reflections?.map((r) => r.reflection).filter(Boolean) || [],
            }),
        })

        if (!response.ok) {
            throw new Error("Failed to generate action")
        }

        const { actionText } = await response.json()

        // Insert new action
        const { data: newAction, error: insertError } = await supabase
            .from("action_logs")
            .insert({
                user_id: user.id,
                action_text: actionText,
                completed_at: null,
            })
            .select()
            .single()

        if (insertError) {
            throw insertError
        }

        revalidatePath("/dashboard")
        return newAction as DailyAction
    } catch (error) {
        console.error("Error generating action:", error)

        // Fallback: Create static action
        const { data: fallbackAction } = await supabase
            .from("action_logs")
            .insert({
                user_id: user.id,
                action_text: "Take 5 minutes to write down 3 things you're grateful for today. Research shows gratitude practice improves well-being and focus.",
                completed_at: null,
            })
            .select()
            .single()

        return fallbackAction as DailyAction
    }
}

export async function markDone(actionId: number, reflection?: string, saveToVault: boolean = false) {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // Update action
    const { error: updateError } = await supabase
        .from("action_logs")
        .update({
            completed_at: new Date().toISOString(),
            reflection: reflection || null,
            saved_to_vault: saveToVault,
        })
        .eq("id", actionId)
        .eq("user_id", user.id)

    if (updateError) {
        throw updateError
    }

    // Get current profile
    const { data: profile } = await supabase
        .from("profiles")
        .select("streak_count, last_action_date")
        .eq("id", user.id)
        .single()

    const today = new Date().toISOString().split("T")[0]
    const lastActionDate = profile?.last_action_date

    let newStreakCount = profile?.streak_count || 0

    // Increment streak if last action was not today
    if (lastActionDate !== today) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayStr = yesterday.toISOString().split("T")[0]

        if (lastActionDate === yesterdayStr) {
            // Continue streak
            newStreakCount += 1
        } else if (!lastActionDate || lastActionDate < yesterdayStr) {
            // Reset streak
            newStreakCount = 1
        }

        // Update profile
        await supabase
            .from("profiles")
            .update({
                streak_count: newStreakCount,
                last_action_date: today,
            })
            .eq("id", user.id)
    }

    // TODO: Handle saveToVault (research_snippets table)
    if (saveToVault && reflection) {
        await supabase
            .from("research_snippets")
            .insert({
                user_id: user.id,
                text: reflection,
                approved: false,
            })
    }

    revalidatePath("/dashboard")
    return { streak: newStreakCount }
}

export async function getStreakData() {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // Get last 7 days of completed actions
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const { data: actions } = await supabase
        .from("action_logs")
        .select("completed_at")
        .eq("user_id", user.id)
        .not("completed_at", "is", null)
        .gte("completed_at", sevenDaysAgo.toISOString())
        .order("completed_at", { ascending: true })

    // Group by date
    const groupedByDate: { [key: string]: number } = {}

    for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split("T")[0]
        groupedByDate[dateStr] = 0
    }

    actions?.forEach((action) => {
        const dateStr = action.completed_at?.split("T")[0]
        if (dateStr && groupedByDate.hasOwnProperty(dateStr)) {
            groupedByDate[dateStr] += 1
        }
    })

    return Object.entries(groupedByDate).map(([date, completed]) => ({
        date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        completed,
    }))
}

export async function fetchVaultActions() {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    const { data: actions, error } = await supabase
        .from("action_logs")
        .select("*")
        .eq("user_id", user.id)
        .or(`reflection.not.is.null,saved_to_vault.eq.true`)
        .order("completed_at", { ascending: false })

    if (error) {
        throw error
    }

    return actions as DailyAction[]
}

export async function checkDailyUsage() {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // Check premium status
    const { data: premium } = await supabase
        .from("premiums")
        .select("subscription_status")
        .eq("user_id", user.id)
        .single()

    const isPremium = premium?.subscription_status === "active"

    // Count today's completed actions
    const today = new Date().toISOString().split("T")[0]

    const { data: todayActions, count } = await supabase
        .from("action_logs")
        .select("*", { count: "exact" })
        .eq("user_id", user.id)
        .not("completed_at", "is", null)
        .gte("completed_at", `${today}T00:00:00`)
        .lte("completed_at", `${today}T23:59:59`)

    return {
        isPremium,
        completedToday: count || 0,
        canComplete: isPremium || (count || 0) < 1,
    }
}
