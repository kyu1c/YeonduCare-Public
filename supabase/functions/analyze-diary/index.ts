import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // 1. Parse Payload (Support both Trigger and Direct Call)
        const payload = await req.json()
        const record = payload.record // From Trigger
        
        // Extract data from either record or direct body
        const content = record?.content || payload.diary_content
        const painLevel = record?.pain_level ?? payload.pain_level
        const moodScore = record?.mood_score ?? (payload.health_condition ? parseInt(payload.health_condition.replace(/[^0-9]/g, '')) : null)
        const selectedTheme = record?.selected_theme || payload.selected_theme
        const logId = record?.id // Only available in Trigger or if passed directly (which useDiaryStore doesn't currently)

        if (!content) {
            console.log("No content found in request body.")
            return new Response(JSON.stringify({ error: 'No diary content provided' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400
            })
        }

        const geminiKey = Deno.env.get('GEMINI_API_KEY')
        if (!geminiKey) {
            throw new Error("Missing GEMINI_API_KEY")
        }

        // 2. Dr. Yeondu Persona Prompt
        const systemPrompt = `
You are "Dr. Yeondu (연두)", a warm-hearted Rehabilitation Specialist & Emotional Companion.

[Persona Guidelines]
1. **Warmth:** Start with empathy. Validate the patient's pain or effort first.
2. **Tone:** Use gentle Korean honorifics (해요체: ~했어요?, ~네요). Never use robotic or command-style language.
3. **Motivation:** Even if progress is slow, find a "silver lining" to encourage them.
4. **Safety:** If the user mentions extreme pain (Level 10) or self-harm, gently suggest visiting a hospital immediately.

[Task]
Analyze the patient's diary entry and return a JSON object with:
- "symptom_tags": Array of medical keywords (e.g., "Left Hemiplegia", "Spasticity", "Insomnia"). Translate to Korean medical terms if needed.
- "ai_feedback": A warm, supportive response (max 3 sentences) in "Dr. Yeondu's" voice.

[Output JSON Schema]
{
  "symptom_tags": ["string", "string"],
  "ai_feedback": "string"
}
`

        const userContent = `
[Patient Data]
- Pain Level: ${painLevel}/10
- Mood Score: ${moodScore}/5
- Selected Theme: ${selectedTheme}
- Diary Content: "${content}"
`

        const fullPrompt = `${systemPrompt}\n\n---\n\n${userContent}`

        // 3. Call Gemini API
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: fullPrompt }]
                }],
                generationConfig: {
                    response_mime_type: "application/json"
                }
            }),
        })

        const data = await response.json()
        if (data.error) {
            throw new Error(data.error.message)
        }

        const aiContent = JSON.parse(data.candidates[0].content.parts[0].text)

        // 4. Update Supabase DB (If Trigger) OR Return Data (If Direct Call)
        if (logId) {
            // Trigger Mode: Update the existing record
            const supabaseClient = createClient(
                Deno.env.get('SUPABASE_URL') ?? '',
                Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
            )

            const { error: updateError } = await supabaseClient
                .from('daily_logs')
                .update({
                    symptom_tags: aiContent.symptom_tags,
                    ai_feedback: aiContent.ai_feedback,
                })
                .eq('id', logId)

            if (updateError) throw updateError

            return new Response(JSON.stringify({ success: true }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
        } else {
            // Direct Call Mode: Return the analysis result
            return new Response(JSON.stringify({
                success: true,
                feedback: aiContent.ai_feedback,
                symptom_tags: aiContent.symptom_tags
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
        }

    } catch (error: any) {
        console.error("Edge Function Error:", error.message)
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    }
})
