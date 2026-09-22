# College Timetable App (PU Timetable)

A modern, responsive, mobile-first college timetable web app built for Section QC 1 (CSE-AIDS).

> **Author**: Created with dedication by **Pushpraj** (Roll No. 08), Section QC 1 (CSE-AIDS).

## 🚀 Features

- **Mobile-First Design**: Optimized for single-hand use on mobile phones with touch-friendly navigation.
- **Real-Time Clock & Schedule Sync**: Automatically detects current day and time using device clock.
- **Happening Now Hero**: Highlights the currently active class with live progress bar and minutes remaining.
- **Live Next-Class Countdown**: Real-time ticking countdown (`Starts in Xm Ys`) until the upcoming lecture or lab.
- **Weekly Timetable**: Full Monday through Saturday view with lecture, lab, and tutorial details.
- **Mid-Week & Saturday Holidays**: Wednesday and every **1st & 3rd Saturday of the month** are automatically marked as official college holidays, with notifications silenced and a quick toggle to inspect regular working schedules.
- **Class Contacts Quick Access (CR & MFT)**: Search and quick-access shortcuts to Class Representatives (CR) **Robin** and **Komal**, and Main Faculty Tutor (MFT) **Vaibhav Joshi Sir** with tap-to-expand contact cards, direct phone calling, WhatsApp chat, and official university email links.
- **Lab Batch Division**: Supports batch filtering between All, `QC 1.1`, and `QC 1.2`.
- **Subject Details Modal**: Tap any class to view faculty name, email link, room/lab location, and class type.
- **Thunder ⚡ & Sakura 🌸 Theme Styles**: Welcoming theme selection prompt at launch with instant 1-tap switcher in the top bar.
  - ⚡ **Thunder Theme**: Signature clean cool tech indigo, cyan accents, and sleek slate aesthetic.
  - 🌸 **Sakura Theme**: Fresh & elegant aesthetic with lovely sakura rose palettes, soft blush glow, chic pastel accents, and midnight plum dark mode.
- **Dark & Light Mode**: Clean, high-contrast theme toggle persisted in `localStorage`.
- **Windows Desktop App (.EXE) & Android (.APK)**: Direct desktop executable launcher for Windows 10/11 and native Android APK download.

---

## 🛠️ Tech Stack

- **React 19**
- **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Motion (Framer Motion)**
- **Lucide React Icons**

---

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18 or newer recommended)
- `npm` or `yarn` or `pnpm` or `bun`

### Installation

1. Unzip the project folder:
   ```bash
   unzip College-Timetable.zip
   cd College-Timetable
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open your browser:
   Visit [http://localhost:3000](http://localhost:3000) (or the URL shown in your terminal).

### Production Build

To build the application for production:
```bash
npm run build
```
The optimized production files will be output to the `dist/` directory.

To preview the production build locally:
```bash
npm run preview
```

---

## 📁 Project Structure

```
College-Timetable/
├── index.html              # HTML entry point
├── package.json            # Project dependencies & scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite build tool configuration
├── README.md               # Documentation & setup guide
├── public/                 # Static assets
└── src/
    ├── App.tsx             # Main application shell & routing
    ├── main.tsx            # React application entry point
    ├── index.css           # Tailwind CSS styles & custom variants
    ├── types.ts            # TypeScript interfaces & types
    ├── components/
    │   ├── Header.tsx        # Top navigation with dark/light mode toggle
    │   ├── TodayView.tsx     # Today's schedule, live class & countdown
    │   ├── WeeklyView.tsx    # Monday-Saturday weekly timetable
    │   ├── TimetableCard.tsx # Class cards (lecture/lab/tutorial/break/holiday)
    │   ├── SubjectModal.tsx  # Subject details & faculty email popup
    │   └── SearchModal.tsx   # Global search modal
    └── data/
        └── timetable.ts    # Section QC 1 timetable data & subject records
```
