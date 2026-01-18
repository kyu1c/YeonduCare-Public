# 🌱 YeonduCare (연두케어)

**스마트 재활 관리 및 의료진 모니터링 플랫폼**  
**Smart Rehabilitation Management Platform for Patients and Doctors**

YeonduCare는 재활 환자와 의료진 간의 간극을 줄이고, 효율적인 치료 관리를 돕기 위해 설계된 통합 솔루션입니다. 환자는 모바일 앱을 통해 일상적인 상태와 재활 기록을 남기고 AI 피드백을 받을 수 있으며, 의료진은 관리자 웹 대시보드를 통해 환자의 데이터를 실시간으로 모니터링하고 분석할 수 있습니다.

---

## 📱 Project Overview (프로젝트 개요)

이 프로젝트는 크게 두 가지 클라이언트로 구성되어 있습니다:

1.  **Mobile App (Patients)**: 환자용 앱. 통증 수치, 감정 상태, 재활 운동 내용을 기록하고 Google Gemini 기반의 AI 맞춤형 피드백을 제공받습니다.
2.  **Admin Web (Doctors/Admins)**: 의료진용 대시보드. 환자들의 기록을 시각화된 데이터로 확인하고, 위험 신호를 감지하며, 전반적인 재활 경과를 관리합니다.

---

## 🛠 Tech Stack (기술 스택)

### 📱 Mobile App (Root Directory)
*   **Framework**: [React Native](https://reactnative.dev/) / [Expo SDK 54](https://expo.dev/)
*   **Language**: TypeScript
*   **Styling**: [NativeWind](https://www.nativewind.dev/) (TailwindCSS)
*   **AI Integration**: Google Gemini API
*   **Navigation**: Expo Router
*   **State Management**: Zustand

### 🖥️ Admin Web (`/admin-web`)
*   **Framework**: [React 19](https://react.dev/) / [Vite](https://vitejs.dev/)
*   **Language**: TypeScript
*   **Styling**: [TailwindCSS 4](https://tailwindcss.com/)
*   **Data Visualization**: Recharts
*   **Routing**: React Router v7

### ☁️ Backend & Infrastructure
*   **BaaS**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Realtime, Edge Functions)
*   **Authentication**: Supabase Auth

---

## 🚀 Getting Started (설치 및 실행 가이드)

이 프로젝트를 로컬 환경에서 실행하기 위한 단계별 가이드입니다.

### 1. Supabase Setup (데이터베이스 구축)
이 프로젝트를 실행하려면 Supabase 프로젝트가 필요합니다.

1.  [Supabase](https://supabase.com/)에서 새 프로젝트를 생성합니다.
2.  프로젝트 대시보드의 **SQL Editor** 메뉴로 이동합니다.
3.  이 리포지토리의 `supabase/full_schema_dump.sql` 파일 내용을 복사합니다.
4.  **⚠️ 중요: `full_schema_dump.sql` 파일 내의 `trigger_analyze_diary` 함수 부분을 찾아 아래 내용을 수정해야 합니다:**
    *   `url`: 본인의 Supabase Project URL로 변경
    *   `Authorization`: 본인의 Supabase Anon Key로 변경
5.  수정한 SQL을 실행(**Run**)하여 테이블과 함수를 생성합니다.
6.  **Edge Functions 배포**:
    *   `supabase/functions` 폴더 내의 함수들을 배포해야 AI 기능이 정상 작동합니다.
    *   Supabase CLI를 사용하여 배포: `supabase functions deploy`
    *   Supabase 대시보드에서 `GEMINI_API_KEY`를 Secret으로 등록해야 합니다: `supabase secrets set GEMINI_API_KEY=your_key`

---

### 2. Environment Setup (환경 변수 설정)
민감한 정보(API Key 등)는 코드에 포함되지 않으므로, 각 환경에 맞는 `.env` 파일을 생성해야 합니다.

#### 📱 Mobile App (`/`)
1.  루트 디렉토리의 `.env.example` 파일을 복사하여 `.env` 파일 생성
2.  아래 내용을 본인의 키값으로 채워주세요:
    ```env
    EXPO_PUBLIC_SUPABASE_URL=https://[YOUR_PROJECT_ID].supabase.co
    EXPO_PUBLIC_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
    EXPO_PUBLIC_GEMINI_API_KEY=[YOUR_GOOGLE_GEMINI_KEY]
    ```

#### 🖥️ Admin Web (`/admin-web`)
1.  `admin-web` 디렉토리의 `.env.example` 파일을 복사하여 `.env` 파일 생성
2.  아래 내용을 본인의 키값으로 채워주세요:
    ```env
    VITE_SUPABASE_URL=https://[YOUR_PROJECT_ID].supabase.co
    VITE_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
    VITE_GEMINI_API_KEY=[YOUR_GOOGLE_GEMINI_KEY]
    ```

---

### 3. Mobile App Run (모바일 앱 실행)

```bash
# 1. 의존성 설치
npm install

# 2. 앱 실행 (환경변수 설정 후)
npm start
```

---

### 4. Admin Web Run (관리자 웹 실행)

```bash
# 1. 웹 디렉토리로 이동
cd admin-web

# 2. 의존성 설치
npm install

# 3. 개발 서버 실행 (환경변수 설정 후)
npm run dev
```

---

## ✨ Key Features (주요 기능)

### Patient App
*   **Daily Log**: 통증 레벨(VAS), 기분, 일기 작성
*   **AI Feedback**: 작성된 일기를 바탕으로 Gemini AI가 건강 조언 및 위로 메시지 제공
*   **Functional Assessment**: 보행 능력, 낙상 경험 등 재활 관련 설문
*   **History**: 캘린더 형태의 과거 기록 조회

### Admin Dashboard
*   **Integrated Monitoring**: 전체 환자 목록 및 위험군 필터링
*   **Statistics**: 통증 추이, 기분 변화, 재활 수행도를 차트로 시각화
*   **AI Summary**: 환자의 장기 데이터를 AI가 요약하여 의료진에게 제공

---

## 🤝 Contributing
Issues and Pull Requests are welcome!
