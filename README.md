# EcoLara Mobile 🌿📱

An interactive, AI-driven climate education and gamified sustainability mobile application built with **React Native (Expo)**, **Supabase**, and **Google Gemini AI**. 

EcoLara helps users learn about climate change, track their environmental footprint, complete daily eco-missions, test their knowledge with adaptive quizzes, and chat with an intelligent AI Eco Mentor.

---

## ✨ Features

- **🤖 AI-Powered Eco Mentor:** Interactive climate chatbot leveraging Google Gemini LLMs with a dynamic offline rule engine fallback.
- **📚 Interactive Learning Modules:** Climate change education structured into engaging, bite-sized lessons.
- **🎯 Adaptive Quiz Engine:** Quiz difficulty dynamically adjusts based on user performance scores.
- **🏆 Gamification System:** Earn EcoPoints, build daily streaks, unlock badges, and level up as you complete tasks.
- **📅 Daily Missions:** Complete 3 daily sustainability missions to earn bonus rewards.
- **📊 Global Leaderboard:** Compare points and levels with other users on the platform.
- **🔐 Secure Authentication:** Seamless authentication and state persistence powered by Supabase Auth (JWT).

---

## 🏗️ System Architecture

The application follows a **3-Tier Client-Server Architecture**:

1. **Presentation Layer (Frontend):** React Native, Expo Router, TypeScript, and Lucide Icons supporting iOS and Android.
2. **Application Layer (Backend Logic):** Adaptive difficulty algorithms, gamification scoring, Supabase Edge Functions, RPC functions, and Google Gemini API integration.
3. **Data Layer (Database):** Supabase PostgreSQL (`profiles`, `user_progress`, `daily_missions`, and `mentor_usage` tables).

---

## 🛠️ Tech Stack

- **Framework:** [Expo](https://expo.dev) / React Native (Expo SDK 54)
- **Language:** TypeScript
- **Routing:** [Expo Router](https://docs.expo.dev/router/introduction/) (File-based navigation)
- **Backend / Database:** [Supabase](https://supabase.com) (PostgreSQL, Edge Functions, Row-Level Security)
- **AI Integration:** Google Gemini API (`gemini-1.5-flash`)
- **Icons & Styling:** Lucide React Native, Expo Linear Gradient

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your development machine:
- [Node.js](https://nodejs.org/) (v18 or higher)
- npm or yarn
- Expo Go app on your physical mobile device (Android/iOS) or an emulator.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/ecolara-mobile.git
   cd ecolara-mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and configure your Supabase and Gemini credentials:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```

5. **Run on your device:**
   - Scan the QR code in your terminal using the **Expo Go** app (Android) or the Camera app (iOS).
   - Or run `npm run android` / `npm run ios` / `npm run web`.

---

## 📂 Project Structure

```text
ecolara-mobile/
├── app/                      # Expo Router screens & layout navigation
│   ├── (tabs)/               # Tab screens (Home, Learn, Missions, Profile)
│   ├── quiz/                 # Quiz interaction screens
│   ├── login.tsx             # Authentication screens
│   └── _layout.tsx           # Main root navigation stack
├── src/
│   ├── components/           # Reusable UI components
│   ├── hooks/                # Custom React Hooks (useAuth, useUserProgress)
│   ├── integrations/         # Supabase client setup & TypeScript schema definitions
│   └── lib/                  # Engine logic (AI Mentor engine, adaptive quiz engine)
├── assets/                   # Static images, fonts, and icons
├── app.json                  # Expo configuration
└── package.json              # Dependencies and scripts
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
