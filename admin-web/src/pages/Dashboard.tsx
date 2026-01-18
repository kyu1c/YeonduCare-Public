import { Activity, AlertTriangle, Calendar, FileText, LogOut, Phone, User, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ClinicalSummary from '../components/ClinicalSummary';
import PatientCalendar from '../components/PatientCalendar';
import { useAuth } from '../contexts/AuthProvider';
import { supabase } from '../lib/supabase';
import type { DiaryEntry, Profile } from '../types/supabase';

type ViewMode = 'chart' | 'calendar' | 'diaries' | 'clinical';

export default function Dashboard() {
    const { signOut } = useAuth();
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [highRiskDiaries, setHighRiskDiaries] = useState<DiaryEntry[]>([]);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [patientDiaries, setPatientDiaries] = useState<DiaryEntry[]>([]);
    const [allPatientDiaries, setAllPatientDiaries] = useState<DiaryEntry[]>([]);
    const [activeToday, setActiveToday] = useState<number>(0);
    const [viewMode, setViewMode] = useState<ViewMode>('chart');

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedPatientId) {
            fetchPatientDiaries(selectedPatientId);
        }
    }, [selectedPatientId]);

    const fetchData = async () => {
        // Fetch Profiles
        const { data: profilesData } = await supabase
            .from('profiles')
            .select('*')
            .eq('role', 'patient');

        if (profilesData) setProfiles(profilesData);

        // Fetch High Risk Diaries
        const { data: riskData } = await supabase
            .from('diary_entries')
            .select('*, profiles(full_name)')
            .eq('is_alert', true)
            .order('date', { ascending: false })
            .limit(5);

        if (riskData) setHighRiskDiaries(riskData);

        // Count active today
        const today = new Date().toISOString().split('T')[0];
        const { count } = await supabase
            .from('diary_entries')
            .select('*', { count: 'exact', head: true })
            .eq('date', today);

        setActiveToday(count || 0);
    };

    const fetchPatientDiaries = async (userId: string) => {
        // Fetch recent 7 for chart
        const { data: recentData } = await supabase
            .from('diary_entries')
            .select('*')
            .eq('user_id', userId)
            .order('date', { ascending: true })
            .limit(7);

        if (recentData) setPatientDiaries(recentData);

        // Fetch all for calendar and clinical summary
        const { data: allData } = await supabase
            .from('diary_entries')
            .select('*')
            .eq('user_id', userId)
            .order('date', { ascending: false })
            .limit(30);

        if (allData) setAllPatientDiaries(allData);
    };

    const selectedPatient = profiles.find(p => p.id === selectedPatientId);

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('ko-KR');
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-900">연두케어 관리자</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600">관리자님, 환영합니다</span>
                        <button
                            onClick={signOut}
                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100"
                        >
                            <LogOut size={18} /> 로그아웃
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                                <Users className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">전체 환자</dt>
                                    <dd className="text-3xl font-semibold text-gray-900">{profiles.length}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-red-500 rounded-md p-3">
                                <AlertTriangle className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">고위험 알림</dt>
                                    <dd className="text-3xl font-semibold text-gray-900">{highRiskDiaries.length}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                                <Activity className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">오늘 활동</dt>
                                    <dd className="text-3xl font-semibold text-gray-900">{activeToday}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Patient List */}
                    <div className="bg-white shadow rounded-lg lg:col-span-1">
                        <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">환자 목록</h3>
                        </div>
                        <ul className="divide-y divide-gray-200 max-h-[700px] overflow-y-auto">
                            {profiles.map((patient) => (
                                <li
                                    key={patient.id}
                                    className={`px-4 py-4 hover:bg-gray-50 cursor-pointer ${selectedPatientId === patient.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                                    onClick={() => setSelectedPatientId(patient.id)}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-blue-600 truncate">{patient.full_name || '이름 없음'}</p>
                                            <p className="text-xs text-gray-500">{patient.disability_type || '장애 유형 미입력'}</p>
                                        </div>
                                    </div>
                                </li>
                            ))}
                            {profiles.length === 0 && (
                                <li className="px-4 py-8 text-center text-gray-400">
                                    등록된 환자가 없습니다
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Detailed View */}
                    <div className="bg-white shadow rounded-lg lg:col-span-3 p-6">
                        {selectedPatient ? (
                            <div>
                                {/* Patient Info Header */}
                                <div className="flex items-start justify-between mb-6 pb-4 border-b border-gray-200">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800">{selectedPatient.full_name}</h2>
                                        <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                                            <span className="flex items-center gap-1">
                                                <User size={14} />
                                                {selectedPatient.disability_type || '장애 유형 미입력'}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Calendar size={14} />
                                                재활 시작: {formatDate(selectedPatient.rehab_start_date)}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Phone size={14} />
                                                보호자: {selectedPatient.guardian_contact || '미등록'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* View Mode Tabs */}
                                <div className="flex gap-2 mb-6">
                                    <button
                                        onClick={() => setViewMode('chart')}
                                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${viewMode === 'chart' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    >
                                        <Activity size={16} /> 통증 추이
                                    </button>
                                    <button
                                        onClick={() => setViewMode('calendar')}
                                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${viewMode === 'calendar' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    >
                                        <Calendar size={16} /> 달력
                                    </button>
                                    <button
                                        onClick={() => setViewMode('diaries')}
                                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${viewMode === 'diaries' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    >
                                        <FileText size={16} /> 다이어리
                                    </button>
                                    <button
                                        onClick={() => setViewMode('clinical')}
                                        className={`px-4 py-2 rounded-lg flex items-center gap-2 ${viewMode === 'clinical' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    >
                                        <AlertTriangle size={16} /> AI 분석
                                    </button>
                                </div>

                                {/* Chart View */}
                                {viewMode === 'chart' && (
                                    <div className="h-80 w-full">
                                        <h3 className="text-lg font-medium text-gray-700 mb-4">통증 레벨 추이 (최근 7일)</h3>
                                        {patientDiaries.length > 0 ? (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={patientDiaries}>
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis dataKey="date" />
                                                    <YAxis domain={[0, 10]} />
                                                    <Tooltip />
                                                    <Legend />
                                                    <Line type="monotone" dataKey="pain_level" stroke="#ef4444" activeDot={{ r: 8 }} name="통증 레벨" />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-400">
                                                다이어리 기록이 없습니다
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Calendar View */}
                                {viewMode === 'calendar' && (
                                    <PatientCalendar
                                        diaries={allPatientDiaries.map(d => ({
                                            date: d.date,
                                            pain_level: d.pain_level
                                        }))}
                                    />
                                )}

                                {/* Diaries View */}
                                {viewMode === 'diaries' && (
                                    <div className="space-y-4 max-h-[500px] overflow-y-auto">
                                        <h3 className="text-lg font-medium text-gray-700">다이어리 기록</h3>
                                        {allPatientDiaries.length > 0 ? (
                                            allPatientDiaries.map((diary) => (
                                                <div key={diary.id} className="border border-gray-200 rounded-lg p-4">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="font-bold text-gray-700">{diary.date}</span>
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${diary.pain_level && diary.pain_level > 7 ? 'bg-red-100 text-red-800' : diary.pain_level && diary.pain_level > 4 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                                            통증: {diary.pain_level}/10
                                                        </span>
                                                    </div>
                                                    {diary.health_condition && (
                                                        <p className="text-sm text-gray-500 mb-1">
                                                            <strong>건강 상태:</strong> {diary.health_condition}
                                                        </p>
                                                    )}
                                                    {diary.therapy_content && (
                                                        <p className="text-sm text-gray-500 mb-1">
                                                            <strong>치료 내용:</strong> {diary.therapy_content}
                                                        </p>
                                                    )}
                                                    {diary.diary_content && (
                                                        <p className="text-gray-600 mb-2">{diary.diary_content}</p>
                                                    )}
                                                    {diary.ai_feedback && (
                                                        <div className="bg-gray-50 p-3 rounded text-sm text-gray-500 italic">
                                                            🤖 AI 피드백: {diary.ai_feedback}
                                                        </div>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center text-gray-400 py-8">
                                                다이어리 기록이 없습니다
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Clinical Summary View */}
                                {viewMode === 'clinical' && (
                                    <ClinicalSummary
                                        patientName={selectedPatient.full_name || '환자'}
                                        diaries={allPatientDiaries.map(d => ({
                                            date: d.date,
                                            pain_level: d.pain_level,
                                            health_condition: d.health_condition,
                                            therapy_content: d.therapy_content,
                                            diary_content: d.diary_content,
                                            ai_feedback: d.ai_feedback
                                        }))}
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-96 text-gray-400">
                                <Users size={48} className="mb-4" />
                                <p>환자를 선택하여 상세 정보를 확인하세요</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
