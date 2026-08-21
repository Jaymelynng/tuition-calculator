# 🧮 Tuition Calculator

A beautiful, drag-and-drop tuition quote builder for gymnastics academies. Built with React, TypeScript, and Supabase.

![React](https://img.shields.io/badge/React-18.2-61dafb?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178c6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.0-646cff?logo=vite)
![Supabase](https://img.shields.io/badge/Supabase-2.39-3ecf8e?logo=supabase)

## ✨ Features

- **Multi-Gym Support** - Switch between gyms with automatic brand color theming
- **Drag & Drop Calendar** - Add kids and drag them to their start date
- **Smart Calculations** - Prorated tuition based on remaining classes in the month
- **Automatic Discounts** - 10% sibling discount, 10% second class discount
- **Quote Export** - Copy to clipboard, email directly, or save & share via link
- **Database Storage** - Quotes saved to Supabase with shareable short codes

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/tuition-calculator.git
cd tuition-calculator
npm install
```

### 2. Set Up Supabase

Create a new Supabase project and run these SQL commands:

```sql
-- Gyms table
CREATE TABLE tuition_gyms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  per_class DECIMAL NOT NULL,
  annual_fee DECIMAL NOT NULL,
  bg_primary TEXT DEFAULT '#3e266b',
  bg_secondary TEXT DEFAULT '#2a1a4a',
  accent_primary TEXT DEFAULT '#3eb29f',
  accent_secondary TEXT DEFAULT '#3e266b',
  text_on_dark TEXT DEFAULT '#ffffff',
  programs JSONB DEFAULT '[]'::jsonb,
  phone TEXT,
  email TEXT
);

-- Quotes table
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  short_code TEXT UNIQUE DEFAULT substr(md5(random()::text), 1, 8),
  gym_id TEXT REFERENCES tuition_gyms(id),
  parent_name TEXT,
  parent_email TEXT,
  parent_phone TEXT,
  family_name TEXT,
  kids JSONB,
  month INTEGER,
  year INTEGER,
  startup_total DECIMAL,
  monthly_total DECIMAL,
  savings_total DECIMAL,
  notes TEXT,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Sample gym data
INSERT INTO tuition_gyms (id, name, per_class, annual_fee, bg_primary, bg_secondary, accent_primary, accent_secondary, programs, phone, email) VALUES
('oas', 'Oasis Gymnastics', 31.25, 55, '#3e266b', '#2a1a4a', '#3eb29f', '#3e266b', '["Advanced Junior", "Girls L1", "Girls L2", "Girls L3", "Junior", "Lil Ninja", "Ninja L1", "Parent Tot", "Preschool", "Rec Tumbling"]', '623-977-6399', 'info@oasisgym.com'),
('sgt', 'Scottsdale Gymnastics', 35.75, 55, '#1f1f1f', '#141414', '#c72b12', '#8a1e0d', '["Advanced Junior", "Girls L1", "Girls L2", "Girls L3", "Junior", "Lil Ninja", "Ninja L1", "Ninja L2", "Ninja L3", "Preschool", "Rec Tumbling & Tramp"]', '480-951-0496', 'info@scottsdalegymnastics.com'),
('est', 'Estrella Gymnastics', 30.00, 55, '#011837', '#010d1f', '#4a90d9', '#011837', '["Advanced Junior", "Girls L1", "Girls L2", "Girls L3", "Junior", "Lil Ninja", "Ninja L1", "Ninja L2", "Preschool", "Tumbling"]', '623-932-1053', 'info@estrellagym.com');
```

### 3. Configure Environment

Copy `.env.example` to `.env` and add your Supabase credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## 📖 Usage

1. **Select a Gym** - Choose from the dropdown on the welcome screen
2. **Start New Quote** - Click "New Family Quote"
3. **Add Kids** - Enter name, age, program, click "+ Add"
4. **Drag to Calendar** - Drag kid chips to their start date
5. **Review Quote** - See prorated calculations on the right
6. **Export** - Copy, email, or save & share

## 🎨 Brand Theming

Each gym can have custom colors that automatically apply:

| Variable | Purpose |
|----------|---------|
| `bg_primary` | Main background color |
| `bg_secondary` | Gradient background |
| `accent_primary` | Buttons, highlights |
| `accent_secondary` | Secondary accents |
| `text_on_dark` | Text color on dark backgrounds |

## 🛠️ Development

```bash
# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
src/
├── App.tsx          # Main application component
├── App.css          # All styles (1000+ lines)
├── index.css        # Base styles & CSS variables
├── main.tsx         # React entry point
├── supabase.ts      # Supabase client setup
├── types.ts         # TypeScript interfaces
└── data/
    └── gyms.ts      # Fallback gym data (not used)
```

## 🔧 Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Database**: Supabase (PostgreSQL)
- **Styling**: Custom CSS with CSS Variables
- **Fonts**: Inter (Google Fonts)

## 📄 License

MIT License - feel free to use for your own gymnastics business!

---

Built with 💜 for gymnastics academies


