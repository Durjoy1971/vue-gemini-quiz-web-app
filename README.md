# 🧠 AI Quiz App

A modern, AI-powered quiz application built with **Vue 3**, **TypeScript**, and **Google Gemini AI**. Generate personalized quizzes on any programming topic, track your progress, and master new skills.

![Vue.js](https://img.shields.io/badge/Vue.js-3.x-4FC08D?logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?logo=firebase)
![Gemini AI](https://img.shields.io/badge/Google-Gemini%20AI-4285F4?logo=google)

## ✨ Features

### AI-Powered Quiz Generation
- Generate quizzes on **any programming topic** using Google Gemini AI
- Choose difficulty: Easy, Medium, or Hard
- Select quiz length: 5 or 10 questions
- Automatic answer validation with detailed explanations

### Smart Learning Experience
- **⏱️ Timed quizzes** with visual countdown
- **⌨️ Keyboard navigation** (1-4 or A-D to answer)
- **📝 Answer review** after completion with explanations
- Progress tracking with score visualization

### AI Quota Management
- **Daily usage limits** with real-time tracking
- **Quota badge** showing remaining quizzes
- **Automatic daily reset** at midnight
- **Firestore persistence** for cross-device sync

### Full Quiz History
- **📊 Track all quiz attempts** with scores and dates
- **🔍 Review past quizzes** with questions and explanations
- **🔄 Retake quizzes** to improve your score
- Best score tracking for each quiz

### Modern Architecture
- **State persistence** - Resume quizzes after page refresh
- **Real-time auth** with Firebase Authentication
- **Responsive design** - Works on desktop and mobile
- **Accessible UI** with ARIA labels and focus management

## 🛠️ Tech Stack

| Category | Technologies |
|----------|-------------|
| **Frontend** | Vue 3, TypeScript, Pinia, Vue Router |
| **Styling** | Tailwind CSS, Custom Components |
| **Backend** | Firebase Auth, Cloud Firestore |
| **AI** | Google Gemini AI (gemini-2.5-flash-lite) |
| **Build** | Vite, ESLint, Prettier |

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI components (Button, Card, Alert, Spinner)
│   └── layout/       # Layout components (AppHeader)
├── views/            # Page components
│   ├── LoginView.vue
│   ├── DashboardView.vue
│   ├── QuizView.vue
│   └── HistoryView.vue
├── stores/           # Pinia state management
├── services/         # Firebase & Gemini API integrations
└── router/           # Vue Router configuration
```

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Add your Firebase and Gemini API keys

# Start development server
npm run dev

# Build for production
npm run build
```

## 🔑 Key Technical Implementations

- **Auth State Persistence**: `onAuthStateChanged` listener for session management across page refreshes
- **LocalStorage Sync**: Quiz progress auto-saved and restored within 1 hour
- **Timer Management**: Centralized timer control in Pinia store with `startTimer`/`stopTimer` actions
- **Firestore Integration**: Quiz questions and answers persisted for review/retake functionality
- **Type Safety**: Full TypeScript coverage with strict mode enabled

## 📱 Screenshots

The app features a clean, modern UI with:
- Gradient backgrounds and smooth transitions
- Interactive quiz cards with hover states
- Real-time score visualization
- Responsive design for all screen sizes

## 📄 License

MIT License - Feel free to use this project as a reference or starting point for your own applications.

---

**Built with ❤️ using Vue 3, TypeScript, and AI**
