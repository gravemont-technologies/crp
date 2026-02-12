"use server"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export async function updateProfile(data: {
    goals?: string[]
    interests?: string[]
    notificationTime?: string
}) {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    const updateData: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
    }

    if (data.goals) updateData.goals = data.goals
    if (data.interests) updateData.interests = data.interests
    if (data.notificationTime) updateData.notification_time = data.notificationTime

    const { error } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("id", user.id)

    if (error) {
        throw error
    }

    revalidatePath("/settings")
    return { success: true }
}

export async function getUsageInsights() {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // Fetch completed actions
    const { data: actions, error: actionsError } = await supabase
        .from("action_logs")
        .select("*")
        .eq("user_id", user.id)
        .not("completed_at", "is", null)
        .order("completed_at", { ascending: false })

    if (actionsError) {
        throw actionsError
    }

    // Calculate time estimates (assume 5 min per action)
    const totalActions = actions?.length || 0
    const estimatedMinutes = totalActions * 5

    // Get recent reflections
    const recentReflections = actions
        ?.filter(a => a.reflection)
        .slice(0, 5)
        .map(a => ({
            date: new Date(a.completed_at).toLocaleDateString(),
            reflection: a.reflection,
        })) || []

    return {
        totalActions,
        estimatedMinutes,
        recentReflections,
    }
}

export async function exportUserData() {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // Fetch profile
    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()

    // Fetch all action logs
    const { data: actions } = await supabase
        .from("action_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

    return {
        profile,
        actions,
        exportedAt: new Date().toISOString(),
    }
}
