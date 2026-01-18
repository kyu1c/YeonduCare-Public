import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';

interface DiaryEntry {
    date: string;
    pain_level: number | null;
}

interface PatientCalendarProps {
    diaries: DiaryEntry[];
    onDateSelect?: (date: string) => void;
}

export default function PatientCalendar({ diaries, onDateSelect }: PatientCalendarProps) {
    const [currentDate, setCurrentDate] = useState(new Date());

    const diaryMap = useMemo(() => {
        const map: Record<string, number | null> = {};
        diaries.forEach(d => {
            map[d.date] = d.pain_level;
        });
        return map;
    }, [diaries]);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const getPainColor = (painLevel: number | null): string => {
        if (painLevel === null) return 'bg-gray-100';
        if (painLevel <= 3) return 'bg-green-200';
        if (painLevel <= 6) return 'bg-yellow-200';
        return 'bg-red-200';
    };

    const days = [];
    // Empty cells for days before the first day of month
    for (let i = 0; i < startDayOfWeek; i++) {
        days.push(<div key={`empty-${i}`} className="h-10"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const hasDiary = dateStr in diaryMap;
        const painLevel = diaryMap[dateStr];

        days.push(
            <div
                key={day}
                onClick={() => hasDiary && onDateSelect?.(dateStr)}
                className={`h-10 flex items-center justify-center rounded-lg text-sm
                    ${hasDiary ? getPainColor(painLevel) + ' cursor-pointer hover:ring-2 ring-blue-400' : 'bg-gray-50'}
                    ${hasDiary ? 'font-semibold' : 'text-gray-400'}
                `}
                title={hasDiary ? `통증: ${painLevel}/10` : '기록 없음'}
            >
                {day}
            </div>
        );
    }

    const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];

    return (
        <div className="bg-white rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
                <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded">
                    <ChevronLeft size={20} />
                </button>
                <h3 className="text-lg font-semibold">
                    {year}년 {monthNames[month]}
                </h3>
                <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded">
                    <ChevronRight size={20} />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
                {dayNames.map(day => (
                    <div key={day} className="h-8 flex items-center justify-center text-xs font-medium text-gray-500">
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {days}
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-green-200"></div>
                    <span>낮음 (1-3)</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-yellow-200"></div>
                    <span>중간 (4-6)</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded bg-red-200"></div>
                    <span>높음 (7-10)</span>
                </div>
            </div>
        </div>
    );
}
