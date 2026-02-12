"use server"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { OpenAI } from "openai"
import { revalidatePath } from "next/cache"

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function saveOnboardingAction(formData: {
    goals: string[]
    interests: string[]
    notificationTime: string
}) {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // 1. Save to profiles table
    const { error: profileError } = await supabase
        .from("profiles")
        .update({
            goals: formData.goals,
            interests: formData.interests,
            notification_time: formData.notificationTime,
            updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)

    if (profileError) {
        console.error("Profile update error:", profileError)
        throw new Error("Failed to update profile")
    }

    // 2. Generate first action via OpenAI
    const prompt = `Goals: ${formData.goals.join(", ")}. Deliver 1 tiny 3-5min research-backed tactic. <200 words.`

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                {
                    role: "system",
                    content: "You are a high-performance coach specializing in productivity, sales, and learning. Provide concise, actionable, research-backed advice."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            max_tokens: 300,
        })

        const tactic = response.choices[0].message.content

        if (tactic) {
            // 3. Insert to action_logs
            const { error: logError } = await supabase
                .from("action_logs")
                .insert({
                    user_id: user.id,
                    action_text: tactic,
                })

            if (logError) {
                console.error("Action log error:", logError)
            }
        }
    } catch (error) {
        console.error("OpenAI error:", error)
        // We don't throw here to avoid failing the whole onboarding if AI fails
    }

    revalidatePath("/dashboard")
    return { success: true }
}
