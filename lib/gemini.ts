import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!API_KEY) {
    console.warn("EXPO_PUBLIC_GEMINI_API_KEY is not set. AI features will not work.");
}

const genAI = new GoogleGenerativeAI(API_KEY || "");

export const getGeminiResponse = async (
    userContent: string,
    systemPrompt: string
): Promise<{ text: string; json?: any }> => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: "gemini-flash-latest",
        });

        const result = await model.generateContent({
            contents: [
                { role: "user", parts: [{ text: systemPrompt + "\n\n" + userContent }] }
            ],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 4096,
            }
        });

        const response = result.response;
        
        console.log("=== GEMINI RAW RESPONSE ===");
        console.log("Candidates:", response.candidates);
        console.log("Prompt feedback:", response.promptFeedback);
        
        const text = response.text();
        
        try {
            const json = JSON.parse(text);
            return { text, json };
        } catch (e) {
            return { text };
        }

    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
};

export const DR_YEONDU_SYSTEM_PROMPT = `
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
`;
