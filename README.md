# MediSlot Frontend

**Better Healthcare, Without the Wait.**

Next.js App Router + TypeScript frontend for the MediSlot healthcare appointment booking and patient–doctor communication platform.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS (Royal Blue `#3E63DD`, Soft Periwinkle `#EDF1FC`, Pastel Mint `#CDEFC2`, Deep Slate `#1E293B`)
- **State & Forms:** TanStack Query, React Hook Form + Zod, Axios (`withCredentials: true`)

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1`
3. Run the development server:
   ```bash
   npm run dev
   ```

## Role-Based Routes

- **Public:** `/`, `/doctors`, `/doctors/[id]`, `/login`, `/register`
- **Patient (`/patient/*`):** Overview, Find Doctors, My Appointments (time-slot booking & cancel), Profile
- **Doctor (`/doctor/*`):** Overview, My Appointments (Approve/Reject/Complete), Schedule & Time Slots CRUD, Patient List, Profile
- **Admin (`/admin/*`):** Overview, User Management (roles & block/unblock), Doctor Verification & Add Doctor (email + password), Specialties CRUD, All Appointments
- **Notifications:** bell in the dashboard topbar, polled every 30 seconds (works on Vercel without websockets)
