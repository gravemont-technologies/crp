import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { createServerSupabaseClient } from "@/lib/supabase-server"

export async function POST(request: NextRequest) {
    try {
        const stripeSecret = process.env.STRIPE_SECRET_KEY
        if (!stripeSecret) {
            console.error("Missing STRIPE_SECRET_KEY env var")
            return NextResponse.json({ error: "Stripe not configured" }, { status: 500 })
        }
        const stripe = new Stripe(stripeSecret, { apiVersion: "2026-01-28.clover" })

        const supabase = await createServerSupabaseClient()

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser()

        if (userError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: [
                {
                    price: process.env.STRIPE_PRICE_ID!,
                    quantity: 1,
                },
            ],
            mode: "subscription",
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgraded=true`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings`,
            client_reference_id: user.id,
            customer_email: user.email,
        })

        return NextResponse.json({ url: session.url })
    } catch (error) {
        console.error("Stripe checkout error:", error)
        return NextResponse.json(
            { error: "Failed to create checkout session" },
            { status: 500 }
        )
    }
}
