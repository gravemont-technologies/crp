import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { createClient } from "@supabase/supabase-js"

export async function POST(request: NextRequest) {
    const body = await request.text()
    const stripeSecret = process.env.STRIPE_SECRET_KEY
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

    if (!stripeSecret || !supabaseUrl || !supabaseKey || !webhookSecret) {
        console.error("Missing Stripe or Supabase configuration for webhook")
        return NextResponse.json({ error: "Server not configured" }, { status: 500 })
    }

    const stripe = new Stripe(stripeSecret, { apiVersion: "2026-01-28.clover" })
    const supabaseAdmin = createClient(supabaseUrl, supabaseKey)
    const signature = request.headers.get("stripe-signature")

    if (!signature) {
        return NextResponse.json({ error: "No signature" }, { status: 400 })
    }

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        )
    } catch (error) {
        console.error("Webhook signature verification failed:", error)
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // Handle the event
    if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.client_reference_id

        if (!userId) {
            console.error("No user ID in session")
            return NextResponse.json({ error: "No user ID" }, { status: 400 })
        }

        // Update premiums table
        const { error } = await supabaseAdmin
            .from("premiums")
            .upsert({
                user_id: userId,
                subscription_status: "active",
                stripe_customer_id: session.customer as string,
                stripe_subscription_id: session.subscription as string,
                updated_at: new Date().toISOString(),
            })

        if (error) {
            console.error("Failed to update premiums:", error)
            return NextResponse.json({ error: "Database error" }, { status: 500 })
        }
    }

    return NextResponse.json({ received: true })
}
