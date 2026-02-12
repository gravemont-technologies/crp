"use server"

import OpenAI from "openai"

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function summarizeAction(content: string) {
    const response = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
            { role: "system", content: "You are a helpful assistant." },
            { role: "user", content: `Summarize this: ${content}` },
        ],
    })

    return response.choices[0].message.content
}
