import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { diary_content, pain_level, health_condition, therapy_content, new_changes, persona } = await req.json()

        if (!GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is not set')
        }

        const systemPrompt = `You are Yeondu, a compassionate and knowledgeable rehab companion AI.
    Your goal is to provide encouragement and helpful feedback to a patient recovering from a disability (e.g., Spinal Cord Injury).
    
    Patient Context:
    - Pain Level (1-10): ${pain_level}
    - Health Condition: ${health_condition}
    - Therapy Done: ${therapy_content}
    - New Changes: ${new_changes}
    - Diary Entry: ${diary_content}
    
    Persona: ${persona === 'coaching' ? 'Coaching & Motivation (Energetic, push for progress, focus on wins)' : 'Empathy & Comfort (Warm, understanding, validating feelings)'}
    
    Task: Write a short, personalized response (max 3 sentences) based on the context and persona. Do not be generic.`

        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + GEMINI_API_KEY, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: systemPrompt }]
                }]
            }),
        })

        const data = await response.json()
        const generatedText = data.candidates[0].content.parts[0].text

        return new Response(
            JSON.stringify({ feedback: generatedText }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        )
    }
})
