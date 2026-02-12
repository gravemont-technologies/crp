import { createServerSupabaseClient } from "@/lib/supabase-server"
import { notFound } from "next/navigation"
import { UploadClient } from "./UploadClient"

export default async function UploadPage() {
    const supabase = await createServerSupabaseClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return null
    }

    // Expert check
    const { data: profile } = await supabase
        .from("profiles")
        .select("is_expert")
        .eq("id", user.id)
        .single()

    if (!profile?.is_expert) {
        return notFound()
    }

    return <UploadClient />
}
