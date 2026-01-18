import { AlertTriangle, Brain, CheckCircle, HelpCircle, Loader2, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import type { ClinicalAnalysis } from '../lib/gemini';
import { generateClinicalSummary } from '../lib/gemini';

interface ClinicalSummaryProps {
    patientName: string;
    diaries: Array<{
        date: string;
        pain_level: number | null;
        health_condition: string | null;
        therapy_content: string | null;
        diary_content: string | null;
        ai_feedback: string | null;
    }>;
}

export default function ClinicalSummary({ patientName, diaries }: ClinicalSummaryProps) {
    const [analysis, setAnalysis] = useState<ClinicalAnalysis | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        setLoading(true);
        setError(null);

        const result = await generateClinicalSummary(patientName, diaries);

        if (result) {
            setAnalysis(result);
        } else {
            setError('분석 생성에 실패했습니다. 다시 시도해주세요.');
        }

        setLoading(false);
    };

    if (diaries.length === 0) {
        return (
            <div className="bg-gray-50 rounded-lg p-6 text-center text-gray-500">
                <Brain className="mx-auto mb-2 text-gray-400" size={32} />
                <p>다이어리 기록이 없어 분석할 수 없습니다.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Brain className="text-purple-600" size={20} />
                    <h3 className="font-semibold text-gray-800">AI 임상 요약</h3>
                </div>
                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader2 className="animate-spin" size={16} />
                            분석 중...
                        </>
                    ) : (
                        <>
                            <Brain size={16} />
                            {analysis ? '다시 분석' : '분석 생성'}
                        </>
                    )}
                </button>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-600 text-sm">
                    {error}
                </div>
            )}

            {analysis && (
                <div className="p-4 space-y-4">
                    {/* Summary */}
                    <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <CheckCircle size={16} className="text-green-600" />
                            요약
                        </h4>
                        <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">
                            {analysis.summary}
                        </p>
                    </div>

                    {/* Pain Trend */}
                    <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <TrendingUp size={16} className="text-blue-600" />
                            통증 추이
                        </h4>
                        <p className="text-gray-600 text-sm bg-blue-50 p-3 rounded-lg">
                            {analysis.pain_trend}
                        </p>
                    </div>

                    {/* Risk Assessment */}
                    <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <AlertTriangle size={16} className="text-orange-600" />
                            위험도 평가
                        </h4>
                        <p className={`text-sm p-3 rounded-lg ${analysis.risk_assessment === '특이사항 없음' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'
                            }`}>
                            {analysis.risk_assessment}
                        </p>
                    </div>

                    {/* Questions for Doctor */}
                    <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <HelpCircle size={16} className="text-purple-600" />
                            의사에게 전할 질문
                        </h4>
                        <ul className="space-y-2">
                            {analysis.questions.map((q, i) => (
                                <li key={i} className="text-sm text-gray-600 bg-purple-50 p-2 rounded-lg">
                                    {i + 1}. {q}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Recommendations */}
                    {analysis.recommendations && analysis.recommendations.length > 0 && (
                        <div>
                            <h4 className="font-medium text-gray-700 mb-2">💡 권장사항</h4>
                            <ul className="space-y-1">
                                {analysis.recommendations.map((r, i) => (
                                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                        <span className="text-green-500">•</span>
                                        {r}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {!analysis && !loading && (
                <div className="p-8 text-center text-gray-500">
                    <p className="text-sm">버튼을 눌러 AI 분석을 생성하세요</p>
                    <p className="text-xs text-gray-400 mt-1">최근 {diaries.length}개의 다이어리를 분석합니다</p>
                </div>
            )}
        </div>
    );
}
