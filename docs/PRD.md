# 연두케어 (YeonduCare) 제품 요구사항 정의서 (PRD)

## 1. 프로젝트 개요
**프로젝트명:** YeonduCare (연두케어)
**비전:** 장애 회복 중이거나 만성 질환을 관리하는 환자들을 위한 통합 재활 및 정신 건강 관리 동반자 서비스를 제공합니다. 연두케어는 환자의 일상 생활과 의료 전문가를 연결하는 가교 역할을 하며, AI를 활용하여 정서적 지지를 제공하고 건강 데이터를 체계적으로 정리합니다.

**타겟 사용자:**
- **주사용자 (Primary):** 재활 치료 중인 환자 (예: 뇌졸중, 부상) 또는 만성 질환 관리자.
- **부사용자 (Secondary):** 환자를 돕는 간병인 및 보호자.
- **제3사용자 (Tertiary):** 환자의 요약 정보를 검토하는 의료 전문가 (의사, 치료사).

## 2. 사용자 역할 (User Roles)
- **Patient (환자):** 매일의 건강 상태를 기록하고, AI와 대화하며, 경과를 추적하는 주 사용자.

## 3. 핵심 사용자 흐름 (Core User Flows)
1.  **온보딩 (Onboarding):**
    - 이메일/비밀번호로 회원가입 (Sign Up).
    - **상세 프로필 설정:** 필수 의료 정보 입력 (Disability Type, Hospital, Doctor, Rehab Start Date).
    - **환영:** "회원가입 완료" 확인 후 로그인으로 이동.

2.  **일일 루틴 (The "Loop"):**
    - **기능 평가 (Functional Assessment):** 수면, 약물 복용, 이동 능력(보행), 안전(낙상) 기록.
    - **일일 기록 (Daily Log):** 통증 수치 (Rehab & Daily), 기분 점수 (Mood Score 1-5) 기록.
    - **일기 작성 (Journaling):** 선택한 테마(성취, 감정, 관찰)에 맞춰 자유롭게 일기 작성.
    - **AI 상호작용 (AI Interaction):** 즉각적인 공감 피드백 수신 또는 AI 조수와 대화.

3.  **의료 검토 (Medical Review):**
    - **요약 생성:** 시스템이 일일 기록과 평가를 특정 기간에 대한 "Medical Summary"로 집계.
    - **의사 모드 (Doctor Mode):** 의사가 핵심 질문과 건강 추세를 한눈에 볼 수 있는 간결한 뷰 제공.

## 4. 주요 기능 및 기능 요구사항

### 4.1 인증 및 사용자 프로필 (Authentication & User Profile)
- **목표:** 사용자를 안전하게 식별하고 의료적 맥락을 파악.
- **기능:**
    - 이메일/비밀번호 인증 (Supabase).
    - **Profile Fields:** Full Name, First/Last Name, Disability Type, Hospital Name, Doctor Name, Rehab Start Date.
    - **요구사항:** 프로필 데이터는 AI가 맥락을 인지하고 답변하는 데 필수적임.

### 4.2 기능 평가 (Functional Assessments - Health Tracking)
- **목표:** 정량적 건강 지표 추적.
- **지표 (Metrics):**
    - **Mobility:** 보행 거리 (Indoor only, >100m, Outdoor).
    - **Safety:** 낙상 사고 여부 (Yes/No).
    - **Medication:** 복용 여부 (Yes/No), 부작용 (Side effects).
    - **Sleep:** 수면 시간 (hours), 피로도 (Fatigue Level 1-5).

### 4.3 일일 기록 및 일기 (Daily Logs & Journaling)
- **목표:** 정성적 웰빙 및 감정 상태 추적.
- **지표 (Metrics):**
    - **Pain:** 재활 통증 (Rehab Pain 0-10), 일상 통증 (Daily Pain 0-10).
    - **Mood:** 5점 척도.
- **Journaling:**
    - 자유 텍스트 입력.
    - **Themes:** 성취 (Achievement), 감정 (Emotion), 관찰 (Observation).
    - **AI Feedback:** Gemini가 생성하는 즉각적이고 지지적인 피드백.

### 4.4 AI 채팅 동반자 (AI Chat Companion)
- **목표:** 정서적 지지 제공 및 비의료적 질문 답변.
- **기능:**
    - 채팅 인터페이스 (User vs. Assistant).
    - 맥락 인지 (사용자 이름, 장애 유형, 최근 기록 등 파악).
    - **안전 (Safety):** 의학적 진단이나 치료 조언을 제공하지 않도록 엄격한 안전장치 마련.

### 4.5 의료 요약 (Medical Summaries)
- **목표:** 의사와의 소통 원활화.
- **기능:**
    - 기록 및 평가의 집계된 뷰 제공.
    - **위험 및 경고 (Risk & Warning):** 자해, 극심한 통증(9-10) 등 위험 징후를 감지하여 별도 섹션에 강조.
    - 진료 방문을 위한 "Key Questions" 생성.
    - 의사가 요약을 확인했는지 추적.

## 5. 기술 아키텍처 (Technical Architecture)
- **Frontend:** React Native (Expo), NativeWind (Tailwind CSS).
- **Backend:** Supabase (PostgreSQL, Auth, Edge Functions).
- **AI:** Google Gemini (Generative AI).
- **State Management:** Zustand.
- **Navigation:** Expo Router.

## 6. 데이터 모델 (Key Tables)
- `profiles`: 사용자 의료 세부 정보.
- `daily_logs`: 핵심 일기 및 통증/기분 추적.
- `functional_assessments`: 신체 건강 지표.
- `chat_messages`: AI-사용자 상호작용 기록.
- `medical_summaries`: 집계된 리포트 (Summary, Risk Assessment, Key Questions).

## 7. 디자인 시스템 및 UI/UX
- **톤앤매너:** 따뜻함, 차분함, 지지적 ("연두"는 연한 초록/새싹을 의미 - 성장과 치유).
- **접근성 (Accessibility):** 고대비 옵션, 큰 터치 영역, 명확한 타이포그래피 (Inter/Roboto).
- **비주얼:** 깔끔하고 의료적으로 신뢰감을 주면서도 친근한 인터페이스.
