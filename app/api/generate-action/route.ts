import { NextRequest, NextResponse } from "next/server"
import { OpenAI } from "openai"

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
    try {
        const { userId, goals, interests, reflections } = await request.json()

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Build prompt with user context
        const goalsText = goals && goals.length > 0 ? goals.join(", ") : "personal growth"
        const interestsText = interests && interests.length > 0 ? ` Interests: ${interests.join(", ")}.` : ""
        const reflectionsText = reflections && reflections.length > 0
            ? ` Past reflections: ${reflections.join(" | ")}.`
            : ""

        const prompt = `User goals: ${goalsText}.${interestsText}${reflectionsText} Deliver 1 tiny research-backed action. <200 words. Executable in <5 min.`

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are a high-performance coach specializing in productivity, learning, and personal growth. Provide concise, research-backed, actionable advice in under 200 words. Each action should be completable in 3-5 minutes and cite credible sources when possible (Harvard, MIT, Stanford, peer-reviewed research)."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            max_tokens: 300,
            temperature: 0.8,
        })

        const actionText = response.choices[0].message.content

        if (!actionText) {
            throw new Error("No content generated")
        }

        return NextResponse.json({ actionText })
    } catch (error) {
        console.error("OpenAI API error:", error)

        // Fallback response
        return NextResponse.json({
            actionText: "Take 5 minutes to write down 3 things you're grateful for today. Research from Harvard Medical School shows that gratitude practice significantly improves well-being, focus, and resilience."
        })
    }
}
