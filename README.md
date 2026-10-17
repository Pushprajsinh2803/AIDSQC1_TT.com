# PU Universal Timetable & Academic Calendar Sync 🎓⚡

A modern, mobile-first, and zero-server-load Timetable & Academic Calendar Synchronizer for Parul University and college students.

## ✨ Features

- **First-Class Onboarding Upload Screen**:
  - Upload any **Weekly Class Timetable** photo (JPEG, PNG, WebP) or PDF.
  - Upload any **Examination Date Sheet** (Mid Sem / End Sem dates, paper codes, timings, hall ticket rooms).
  - 1-Click Instant Demo Presets available (**Section QC 1**, **Section QC 2**, and **Mid Sem Exams**).
  - **Zero Gemini API Key required from students** — works completely out of the box!
- **Exact Same Beautiful UI**:
  - Live activity countdown timer ("Next class in 14m", class progress indicator).
  - Current lecture status with batch splits (QC 1.1 / QC 1.2 or Batch 1 / Batch 2).
  - Weekly view with single day and full Monday to Saturday matrix grid.
  - Examination list view with subject details, dates, and timings.
  - Audio chimes & system notification reminders (10-minute and 5-minute pre-class alerts).
  - Thunder ⚡ and Sakura 🌸 theme styles with dark/light mode toggle.
- **Academic Calendar Upload**:
  - In the Academic Calendar tab, tap **"Upload Academic Calendar"** to upload any semester circular photo or PDF.
  - Automatically parses and populates milestones, teaching phases, internal/remedial exams, submissions, and vacations.
  - Pre-loaded with the official PU 2026-27 Academic Calendar by default.
- **Zero Database & Zero Server Load**:
  - Everything is saved directly in browser `localStorage`.
  - Can easily handle 10,000+ simultaneous students with 0 database bottlenecks.

## 🚀 Getting Started

### Local Development
```bash
npm install
npm run dev
```

### Production Build
```bash
npm run build
```

## 🌐 Deploy to Vercel

1. Push this repository to GitHub under your account:
   ```bash
   git remote add origin https://github.com/Pushprajsinh2803/pu-timetable-sync.git
   git push -u origin main
   ```
2. Go to [Vercel](https://vercel.com/new).
3. Import the `pu-timetable-sync` repository.
4. Click **Deploy**! (Optionally set `GEMINI_API_KEY` in Vercel project environment variables for enhanced multimodal AI scanning).
