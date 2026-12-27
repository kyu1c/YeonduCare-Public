# 🌱 YeonduCare

**Smart Rehabilitation Management Platform for Patients and Professionals**

**Case Study:** [kyu1c.github.io/projects/yeondu-care](https://kyu1c.github.io/projects/yeondu-care/)

YeonduCare is an integrated solution designed to connect daily home rehabilitation logs with brief clinical visits. Ideally suited for spinal cord injury (SCI) and general rehabilitation contexts, it offers a seamless connection through two dedicated interfaces.

*   **Patients** track their daily condition, pain levels, and rehabilitation exercises via the **Mobile App**, receiving instant AI-powered feedback.
*   **Medical Professionals** monitor real-time data, visualize trends, and detect high-risk signals through the **Admin Web Dashboard**.

---

## 📱 Project Overview

This project consists of two main clients sharing a single Supabase backend:

1.  **Mobile App (Patients)**: Built with React Native & Expo. Allows patients to log VAS pain scores, emotional states, and diary entries. It leverages Google Gemini AI to provide empathetic and clinical feedback.
2.  **Admin Web (Doctors/Admins)**: Built with React 19 & Vite. A comprehensive dashboard to view patient statistics, generate AI clinical summaries, and manage risk assessments.

---

## 🛠 Tech Stack

### 📱 Mobile App (Root Directory)
*   **Framework**: [React Native](https://reactnative.dev/) / [Expo SDK 54](https://expo.dev/)
*   **Language**: TypeScript
*   **Styling**: [NativeWind](https://www.nativewind.dev/) (TailwindCSS)
*   **AI Engine**: Google Gemini API
*   **State Management**: Zustand

### 🖥️ Admin Web (`/admin-web`)
*   **Framework**: [React 19](https://react.dev/) / [Vite](https://vitejs.dev/)
*   **Language**: TypeScript
*   **Styling**: [TailwindCSS 4](https://tailwindcss.com/)
*   **Visualization**: Recharts
*   **Routing**: React Router v7

### ☁️ Backend & Infrastructure
*   **BaaS**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Realtime)
*   **Serverless**: Supabase Edge Functions (Deno)

---

## 🚀 Getting Started

We provide a **unified setup** script to automate configuration. You don't need to manually create `.env` files or edit SQL dumps.

### 1. Unified Setup ✨
1.  **Prepare API Keys**:
    *   **Supabase**: Get your `Project URL` and `Anon Key` from [Supabase Dashboard](https://supabase.com/dashboard/project/_/settings/api).
    *   **Gemini**: Get your API Key from [Google AI Studio](https://aistudio.google.com/).

2.  **Configure `setup.json`**:
    *   Open `setup.json` in the root directory.
    *   Fill in your `project_url`, `anon_key`, and `gemini_api_key`.

3.  **Run the Setup Script**:
    ```bash
    npm run setup
    ```
    *   This will automatically generate `.env` files for both Mobile and Web apps.
    *   It also generates a `supabase/final_schema.sql` file with your specific credentials injected.

### 2. Database Setup
1.  Go to the **SQL Editor** in your Supabase Dashboard.
2.  Open the auto-generated `supabase/final_schema.sql` (created in step 1).
3.  Copy and Paste the content into the editor and click **Run**.
    *   *This sets up all tables, RLS policies, and triggers.*

### 3. Run Application

#### 📱 Mobile App
```bash
npm install
npm start
# Scan the QR code with your phone or press 'i' for iOS Simulator
```

#### 🖥️ Admin Web
```bash
cd admin-web
npm install
npm run dev
# Open http://localhost:5173
```

---

## ✨ Key Features

### Patient App
*   **Daily Health Log**: Track Pain (VAS), Mood, and rehabilitation activities.
*   **AI Companion**: "Dr. Yeondu" provides warm, clinically relevant feedback using Generative AI.
*   **Functional Assessment**: Log walking distance, fall incidents, and medication side effects.
*   **Visual History**: Calendar view to track progress over time.

### Admin Dashboard
*   **Patient Monitoring**: Real-time list of patients with "High Risk" flags.
*   **Data Visualization**: Interactive charts for pain trends and rehabilitation consistency.
*   **AI Clinical Summary**: Auto-generated summaries of patient diaries for quick medical review.

> **Note:** Research prototype built for rehabilitation support; not intended for clinical diagnosis or medical treatment.

---

<br><br><br>

# 🌱 YeonduCare (연두케어) - Korean Version

**스마트 재활 관리 및 의료진 모니터링 플랫폼**

**케이스 스터디:** [kyu1c.github.io/projects/yeondu-care](https://kyu1c.github.io/projects/yeondu-care/)

YeonduCare는 재활 환자와 의료진 간의 간극을 줄이고, 효율적인 치료 관리를 돕기 위해 설계된 통합 솔루션입니다. 환자는 모바일 앱을 통해 일상적인 상태와 재활 기록을 남기고 AI 피드백을 받을 수 있으며, 의료진은 관리자 웹 대시보드를 통해 환자의 데이터를 실시간으로 모니터링하고 분석할 수 있습니다.

---

## 📱 프로젝트 개요

이 프로젝트는 크게 두 가지 클라이언트로 구성되어 있습니다:

1.  **Mobile App (Patients)**: 환자용 앱. 통증 수치, 감정 상태, 재활 운동 내용을 기록하고 Google Gemini 기반의 AI 맞춤형 피드백을 제공받습니다.
2.  **Admin Web (Doctors/Admins)**: 의료진용 대시보드. 환자들의 기록을 시각화된 데이터로 확인하고, 위험 신호를 감지하며, 전반적인 재활 경과를 관리합니다.

---

## 🛠 기술 스택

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

## 🚀 설치 및 실행 가이드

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

## ✨ 주요 기능

### Patient App
*   **Daily Log**: 통증 레벨(VAS), 기분, 일기 작성
*   **AI Feedback**: 작성된 일기를 바탕으로 Gemini AI가 건강 조언 및 위로 메시지 제공
*   **Functional Assessment**: 보행 능력, 낙상 경험 등 재활 관련 설문
*   **History**: 캘린더 형태의 과거 기록 조회

### Admin Dashboard
*   **Integrated Monitoring**: 전체 환자 목록 및 위험군 필터링
*   **Statistics**: 통증 추이, 기분 변화, 재활 수행도를 차트로 시각화
*   **AI Summary**: 환자의 장기 데이터를 AI가 요약하여 의료진에게 제공

> **참고:** 재활 지원을 위한 연구 프로토타입이며, 의학적 진단이나 치료를 대체하지 않습니다.

---

## 🤝 Contributing
Issues and Pull Requests are welcome!
