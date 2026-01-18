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

### 1. Unified Setup (간편 설정) ✨
이 프로젝트는 복잡한 설정을 한 곳에서 관리할 수 있도록 자동화된 스크립트를 제공합니다.

1.  **필요한 키 준비**:
    *   **Supabase Project URL & Anon Key**: Supabase 대시보드 > Project Settings > API
    *   **Gemini API Key**: [Google AI Studio](https://aistudio.google.com/)

2.  **설정 파일 입력**:
    *   프로젝트 루트에 있는 `setup.json` 파일을 엽니다.
    *   `project_url`, `anon_key`, `gemini_api_key` 값을 입력하고 저장합니다.

3.  **설정 스크립트 실행**:
    ```bash
    npm run setup
    ```
    *   이 명령어를 실행하면 **모바일용 `.env`**, **웹용 `.env`**, 그리고 **SQL 스키마 파일**이 자동으로 생성됩니다.

---

### 2. Database Setup (데이터베이스 구축)

1.  [Supabase](https://supabase.com/) 대시보드의 **SQL Editor**로 이동합니다.
2.  위 단계에서 자동 생성된 `supabase/final_schema.sql` 파일을 엽니다. (스크립트가 이미 사용자의 URL과 Key를 내부에 적용해 두었습니다!)
3.  내용을 복사하여 SQL Editor에 붙여넣고 **Run**을 실행하면 끝입니다.

**(AI 기능 활성화 - 선택사항)**
*   Edge Functions를 배포하려면: `supabase functions deploy`

---

### 3. Run Application (앱 실행)

#### 📱 Mobile App
```bash
npm install
npm start
```

#### 🖥️ Admin Web
```bash
cd admin-web
npm install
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
