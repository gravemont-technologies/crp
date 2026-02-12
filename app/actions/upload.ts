"use server"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { revalidatePath } from "next/cache"

export async function submitSnippetAction(formData: {
    text: string
    source: string
    tags: string[]
}) {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        throw new Error("Unauthorized")
    }

    // Double check expert status on server
    const { data: profile } = await supabase
        .from("profiles")
        .select("is_expert")
        .eq("id", user.id)
        .single()

    if (!profile?.is_expert) {
        throw new Error("Access denied: Expert status required")
    }

    // Insert into research_snippets
    const { error: insertError } = await supabase
        .from("research_snippets")
        .insert({
            user_id: user.id,
            text: formData.text,
            source: formData.source,
            tags: formData.tags,
            approved: false,
        })

    if (insertError) {
        console.error("Snippet submission error:", insertError)
        throw new Error("Failed to submit snippet")
    }

    revalidatePath("/settings")
    return { success: true }
}
