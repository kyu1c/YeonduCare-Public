import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');

const CLINICAL_PROMPT = `당신은 재활 전문 의료진을 돕는 AI 어시스턴트입니다.
아래 환자의 최근 다이어리 기록들을 분석하여 임상적 관점에서 요약해주세요.

분석 초점: 통증 패턴, 기능 변화, 감정 상태, 주의가 필요한 증상

반드시 **한국어로** 작성하고, 아래 JSON 형식만 반환하세요:
{
  "summary": "한국어 요약 (5-6문장)",
  "risk_assessment": "위험 및 경고 내용 (없으면 '특이사항 없음')",
  "questions": ["의사에게 전할 질문1", "질문2", "질문3"],
  "pain_trend": "통증 추이 설명",
  "recommendations": ["권장사항1", "권장사항2"]
}`;

export interface ClinicalAnalysis {
    summary: string;
    risk_assessment: string;
    questions: string[];
    pain_trend: string;
    recommendations: string[];
}

export async function generateClinicalSummary(
    patientName: string,
    diaries: Array<{
        date: string;
        pain_level: number | null;
        health_condition: string | null;
        therapy_content: string | null;
        diary_content: string | null;
        ai_feedback: string | null;
    }>
): Promise<ClinicalAnalysis | null> {
    if (!GEMINI_API_KEY) {
        console.error('Gemini API key not configured');
        return null;
    }

    if (diaries.length === 0) {
        return null;
    }

    const diaryText = diaries.map(d => `
날짜: ${d.date}
통증 레벨: ${d.pain_level ?? 'N/A'}/10
건강 상태: ${d.health_condition ?? 'N/A'}
치료 내용: ${d.therapy_content ?? 'N/A'}
일지 내용: ${d.diary_content ?? 'N/A'}
AI 피드백: ${d.ai_feedback ?? 'N/A'}
---`).join('\n');

    const fullPrompt = `${CLINICAL_PROMPT}

환자명: ${patientName}

최근 다이어리 기록:
${diaryText}`;

    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(fullPrompt);
        const response = result.response;
        const text = response.text();

        // Parse JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]) as ClinicalAnalysis;
        }
        return null;
    } catch (error) {
        console.error('Error generating clinical summary:', error);
        return null;
    }
}
