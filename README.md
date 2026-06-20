# 🌿 EcoPulse AI — Carbon Twin Platform

<div align="center">

![EcoPulse AI](https://img.shields.io/badge/EcoPulse-AI-22c55e?style=for-the-badge&logo=leaf&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

**An AI-powered Carbon Twin Platform that creates a digital representation of your environmental impact and predicts how your future choices will shape the planet.**

[🌐 Live Demo](https://ecopulse-ai-plum.vercel.app/)

</div>

---

## 📸 Screenshots

| Landing Page | Dashboard | Carbon Twin |
|---|---|---|
| ![Home](IMAGES/landing.png) | ![Dashboard](IMAGES/dashboard.png) | ![Carbon Twin](IMAGES/carbon_twin.png) |

| Challenges | Knowledge Hub | Reports |
|---|---|---|
| ![Challenges](IMAGES/challenges.png) | ![Knowledge](IMAGES/knowledge.png) | ![Reports](IMAGES/reports.png) |

---

## 🌍 What is EcoPulse AI?

EcoPulse AI is not just another carbon calculator. It is a full-stack AI platform that builds a **digital Carbon Twin** of the user — a live, data-driven model of your environmental footprint — and shows you exactly how today's choices shape tomorrow's planet.

> **"Most apps tell you your footprint. EcoPulse AI shows you your future."**

Built for the **Google PromptWars Hackathon**, EcoPulse AI demonstrates how AI, gamification, and beautiful data visualisation can drive real sustainable behaviour change.

---

## ✨ Features

### 🤖 Carbon Twin AI *(Flagship Feature)*
The core innovation. Users input their lifestyle across 5 categories and the Gemini AI generates:

- **Current You** — Live carbon footprint with health score (0–100), category breakdown, weakest and strongest areas
- **Future Green You** — AI-simulated version after sustainable changes, showing CO₂ reduction, money saved, and trees equivalent
- **Emission Radar** — Interactive radar chart comparing current vs green twin across all categories
- **Category Breakdown** — Bar chart with side-by-side current vs green comparison
- **Carbon Time Machine** — Line chart showing projected CO₂ trajectory over 1 month, 6 months, and 1 year
- **AI Recommendations** — Ranked list of personalised actions with impact estimates

### 🔍 Eco Detective AI
AI analyses your habits and identifies:
- Highest emission source with percentage contribution
- Wasteful activities and missed opportunities
- Actionable, specific recommendations like *"Switching to bus twice weekly saves 140 kg CO₂/year"*

### 📊 Green Impact Dashboard
At-a-glance overview of your entire eco journey:
- Carbon health score, eco points, day streak, completed challenges
- Radial score ring and donut breakdown chart
- Green Twin potential teaser with CO₂ savings
- Quick action shortcuts to all major features

### 🏆 Eco Challenges & Gamification
- **20 daily challenges** across 6 categories: transport, energy, food, waste, shopping, nature
- **Green Streak System** — tracks consecutive eco-friendly days with a 7-day visual dot grid
- **Achievement Badges** — 5 milestone badges (🌱 Green Beginner → 🏆 Net Zero Hero) unlocked dynamically
- **Points system** — earn points for every completed challenge
- **Progress bar** toward next badge unlock

### 📔 Carbon Diary
- Manual daily activity logging (travel, electricity, food, purchases, waste)
- Automatic CO₂ calculation from inputs
- CO₂ trend line chart (last 14 entries)
- Stacked bar chart breakdown by category
- Expandable journal entries with notes

### 📄 AI Sustainability Reports
- Full visual summary of Carbon Twin, challenges, diary, and achievements
- **One-click PDF download** with professional formatting, green header, page numbers, and all data sections
- **AI Weekly Summary** powered by Gemini — personalised 150-word motivation and action plan
- Radar, pie, bar, and line charts all in one page

### 🃏 Knowledge Hub
- **20 EcoFlash Cards** across 6 categories with tap-to-reveal interaction
- **15 Sustainability Quotes** with navigation and save-to-favourites
- Card of the Day and Quote of the Day (seeded by date)
- Search, category filter, favourites filter, and random card
- Grid view with 2-line preview and category tags

### ⚙️ Settings
- Profile management (display name update via Firebase)
- **Theme switcher** — Light, Dark, System (persisted)
- Units (metric/imperial) and currency preferences
- Notification preferences with toggle switches
- Password change with strength indicator and re-authentication
- Data & Privacy panel with clear data and sign-out options

### 🔐 Authentication
- Email/Password registration and sign-in
- Google OAuth sign-in (one click)
- Protected routes via Next.js middleware
- Firebase Firestore security rules

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS + inline CSS variables |
| **UI Components** | Shadcn UI + custom components |
| **Authentication** | Firebase Authentication |
| **Database** | Cloud Firestore (Firebase Spark — free) |
| **AI** | Google Gemini 1.5 Flash (free tier) |
| **State Management** | Zustand with persist middleware |
| **Charts** | Recharts |
| **Forms** | React Hook Form + Zod validation |
| **PDF Generation** | jsPDF |
| **Hosting** | Vercel (free tier) |
| **Theme** | next-themes |

---

## 🗂️ Project Structure

```
ecopulse-ai/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page
│   │   ├── layout.tsx                  # Root layout
│   │   ├── globals.css                 # CSS variables (light/dark)
│   │   ├── auth/
│   │   │   ├── login/page.tsx          # Sign in page
│   │   │   └── register/page.tsx       # Register page
│   │   ├── dashboard/
│   │   │   ├── layout.tsx              # Sidebar layout
│   │   │   ├── dashboard/page.tsx      # Main dashboard
│   │   │   ├── carbon-twin/page.tsx    # Carbon Twin AI
│   │   │   ├── challenges/page.tsx     # Eco Challenges
│   │   │   ├── diary/page.tsx          # Carbon Diary
│   │   │   ├── reports/page.tsx        # Reports + PDF
│   │   │   ├── knowledge/page.tsx      # Flash Cards + Quotes
│   │   │   └── settings/page.tsx       # Settings
│   │   └── api/
│   │       ├── carbon-twin/route.ts    # Gemini carbon twin API
│   │       ├── ai-coach/route.ts       # Gemini coach API
│   │       └── weekly-report/route.ts  # Gemini report API
│   ├── components/
│   │   ├── shared/
│   │   │   └── ThemeProvider.tsx
│   │   └── ui/
│   │       ├── toast.tsx
│   │       └── toaster.tsx
│   ├── hooks/
│   │   └── use-toast.ts
│   ├── lib/
│   │   ├── firebase.ts                 # Firebase init
│   │   └── gemini.ts                   # Gemini AI helpers
│   ├── store/
│   │   └── useStore.ts                 # Zustand global state
│   ├── types/
│   │   └── index.ts                    # TypeScript interfaces
│   └── middleware.ts                   # Route protection
├── .env.local                          # Environment variables
├── components.json                     # Shadcn config
├── tailwind.config.ts
├── next.config.ts
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn
- A Firebase project (free Spark plan)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/ecopulse-ai.git
cd ecopulse-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the project root:

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Set up Firebase

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password and Google providers
3. Create **Firestore Database** in production mode
4. Copy your web app config into `.env.local`
5. Publish Firestore security rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /carbonTwins/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### 5. Run locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## 🌐 Deployment on Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repository
3. Add all environment variables from `.env.local` in the **Environment Variables** section
4. Click **Deploy**

### 3. Fix Google Sign-In on Vercel

After deployment, add your Vercel domain to Firebase:

1. **Firebase Console** → Authentication → Settings → **Authorized domains** → Add `your-app.vercel.app`
2. **Google Cloud Console** → APIs & Services → Credentials → OAuth 2.0 Client → Add `https://your-project.firebaseapp.com/__/auth/handler` to Authorized redirect URIs

---

## 🔒 Security Implementation

| Feature | Implementation |
|---|---|
| Authentication | Firebase Auth with JWT tokens |
| Route protection | Next.js middleware checks auth state |
| Input validation | Zod schemas on all API routes |
| Rate limiting | In-memory rate limiter on AI API routes (5 req/min) |
| Firestore rules | User-scoped read/write rules — no cross-user access |
| Environment variables | Server-side secrets never exposed to client |
| XSS prevention | React's built-in escaping + no dangerouslySetInnerHTML |

---

## ♿ Accessibility

- Semantic HTML throughout all pages
- ARIA labels on all interactive elements
- Keyboard navigation support
- Focus indicators on all buttons and inputs
- `role="alert"` on all error messages
- `aria-label` on icon-only buttons
- High contrast support via CSS variables
- `aria-current="page"` on active nav items
- Mobile-first responsive design

---

## 📊 Demo Flow (3 Minutes)

This is the recommended order to demo EcoPulse AI to judges:

```
1. 🏠  Landing page  →  show Carbon Twin concept
2. 📝  Register      →  Google sign-in (one click)
3. 📊  Dashboard     →  health score, streak, quick actions
4. ⚡  Carbon Twin   →  fill form → generate AI carbon profile
5. 📈  Results       →  radar chart, time machine, AI recommendations
6. 🏆  Challenges    →  mark done → badge unlocked → streak updated
7. 📔  Diary         →  log today's activity → see CO₂ calculated live
8. 📄  Reports       →  download PDF → AI weekly summary
9. 🃏  Knowledge     →  flip a flash card → save a quote
10. ⚙️  Settings     →  switch to dark mode live
```

---

## 🧪 Running Tests

```bash
# Unit tests
npm run test

# Tests with coverage
npm run test:coverage

# End-to-end tests
npm run test:e2e

# E2E with UI
npm run test:e2e:ui
```

---

## 📦 Key Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run test         # Run Jest unit tests
npm run test:e2e     # Run Playwright E2E tests
```

---

## 🌱 Environment Variables Reference

| Variable | Description | Required |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web API key | ✅ |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | ✅ |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID | ✅ |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | ✅ |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | ✅ |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID | ✅ |
| `GEMINI_API_KEY` | Google Gemini API key from AI Studio | ✅ |

---

## 🗄️ Firestore Schema

```
users/
  {userId}/
    email:        string
    displayName:  string
    createdAt:    timestamp
    points:       number
    streak:       number
    achievements: string[]

carbonTwins/
  {userId}/
    currentTwin:     { totalCO2, breakdown, healthScore, weakestArea, strongestArea }
    greenTwin:       { totalCO2, breakdown, healthScore, potentialReduction, moneySaved, treesEquivalent }
    recommendations: [{ area, action, impact }]
    ecoDetective:    { highestSource, percentage, insight }
    updatedAt:       timestamp
```

---

## 🤝 Contributing

Contributions are welcome. Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request



---

## 🙏 Acknowledgements

- [Google Gemini AI](https://ai.google.dev/) — Free AI tier that powers Carbon Twin generation
- [Firebase](https://firebase.google.com/) — Free authentication and database
- [Recharts](https://recharts.org/) — Beautiful, composable React charts
- [Shadcn UI](https://ui.shadcn.com/) — Accessible, customisable UI components
- [Lucide Icons](https://lucide.dev/) — Clean, consistent icon set
- [jsPDF](https://github.com/parallax/jsPDF) — Client-side PDF generation
- [Zustand](https://zustand-demo.pmnd.rs/) — Lightweight state management

---

<div align="center">

Built with 💚 for a sustainable future

**EcoPulse AI — Your Carbon Twin Platform**

*Understand · Track · Reduce · Improve*

</div>