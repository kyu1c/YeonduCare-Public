// types/disability.ts

export type SeverityLevel = {
    label: string; // Display text for the user
    value: number | string; // System value to save in DB
    mbi_range?: string; // Optional metadata
};

export type DisabilityDetail = {
    name: string;
    levels: SeverityLevel[];
};

export interface DisabilitySelection {
    category: string;
    detail: string;
    severity: number;  // 1-6 for grade
}

export type DisabilityCategory = {
    category: string;
    details: DisabilityDetail[];
};

export const DISABILITY_DATA: DisabilityCategory[] = [
    {
        "category": "뇌졸중 / 뇌손상 (Stroke/TBI)",
        "details": [
            {
                "name": "왼쪽 편마비 (Left Hemiplegia)",
                "levels": [
                    { "label": "혼자서 걷고 손을 자유롭게 써요 (경증)", "value": 1, "mbi_range": "90+" },
                    { "label": "지팡이나 보조기로 혼자 걸을 수 있어요", "value": 2, "mbi_range": "60-89" },
                    { "label": "걸을 때 누군가의 도움이 필요해요", "value": 3, "mbi_range": "40-59" },
                    { "label": "휠체어를 타거나 침대에서 생활해요 (중증)", "value": 4, "mbi_range": "<40" }
                ]
            },
            {
                "name": "오른쪽 편마비 (Right Hemiplegia)",
                "levels": [
                    { "label": "혼자서 걷고 손을 자유롭게 써요 (경증)", "value": 1 },
                    { "label": "지팡이나 보조기로 혼자 걸을 수 있어요", "value": 2 },
                    { "label": "걸을 때 누군가의 도움이 필요해요", "value": 3 },
                    { "label": "휠체어를 타거나 침대에서 생활해요 (중증)", "value": 4 }
                ]
            }
        ]
    },
    {
        "category": "척수 손상 (Spinal Cord Injury)",
        "details": [
            {
                "name": "경추 손상 (C-spine, 목/전신)",
                "levels": [
                    { "label": "손가락을 움직여 숟가락질을 할 수 있어요", "value": "incomplete_c" },
                    { "label": "팔은 움직이지만 손가락 힘이 약해요", "value": "weak_hands" },
                    { "label": "어깨 아래로는 움직이기 어려워요", "value": "complete_c" }
                ]
            },
            {
                "name": "흉/요추 손상 (T/L-spine, 하반신)",
                "levels": [
                    { "label": "보조기를 차고 서거나 조금 걸을 수 있어요", "value": "incomplete_tl" },
                    { "label": "휠체어를 혼자 밀 수 있어요", "value": "manual_wheelchair" },
                    { "label": "휠체어로 이동할 때 도움이 필요해요", "value": "assist_wheelchair" }
                ]
            }
        ]
    },
    {
        "category": "파킨슨병 (Parkinson's)",
        "details": [
            {
                "name": "파킨슨 (Parkinson's)",
                "levels": [
                    { "label": "증상이 한쪽에만 있고 생활에 지장이 없어요", "value": 1 },
                    { "label": "양쪽에 증상이 있지만 균형은 잡을 수 있어요", "value": 2 },
                    { "label": "걷다가 가끔 중심을 잃을 때가 있어요", "value": 3 },
                    { "label": "걸을 때 부축이나 보조기가 꼭 필요해요", "value": 4 },
                    { "label": "휠체어 없이는 이동하기 어려워요", "value": 5 }
                ]
            }
        ]
    },
    {
        "category": "골절 / 인공관절 (Fracture/Joint)",
        "details": [
            {
                "name": "고관절/무릎/어깨 (Joints)",
                "levels": [
                    { "label": "수술 직후라 통증이 심해요", "value": "acute" },
                    { "label": "목발이나 워커로 걷는 연습을 하고 있어요", "value": "recovery" },
                    { "label": "일상생활은 가능하지만 근력 운동이 필요해요", "value": "maintenance" }
                ]
            }
        ]
    },
    {
        "category": "절단 장애 (Amputation)",
        "details": [
            {
                "name": "상지/하지 절단",
                "levels": [
                    { "label": "아직 의수/의족을 착용하기 전이에요 (상처 회복기)", "value": "pre_prosthetic" },
                    { "label": "의수/의족을 착용하고 적응하는 중이에요", "value": "prosthetic_training" }
                ]
            }
        ]
    }
];
