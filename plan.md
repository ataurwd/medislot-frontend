# MediSlot Frontend — Phase-by-Phase Implementation Plan

> **Project:** MediSlot — *Better Healthcare, Without the Wait.*  
> **Stack:** Next.js (App Router), TypeScript, Tailwind CSS, React Hook Form + Zod, TanStack Query, Axios (`withCredentials: true`), Socket.IO Client  
> **Scope Note:** No payment gateway/method is included. Patients book appointments directly by selecting an available date & time slot.

---

## Design System & Visual Tokens

| Token | Hex | Usage |
|---|---|---|
| Primary Royal Blue | `#3E63DD` | Primary CTA buttons, navbar pill actions, active states |
| Soft Periwinkle | `#EDF1FC` | Soft feature cards, hero organic backdrop, icon circles |
| Pastel Mint | `#CDEFC2` | Secondary accent buttons, hero organic accent, specialty badges |
| Deep Slate (Navy) | `#1E293B` | Primary headings, body text, dashboard sidebar |
| Background | `#F7F9FC` | Main page background with subtle mint-to-lavender framing |
| Surface | `#FFFFFF` | Clean rounded cards (`rounded-2xl`), dialogs, forms |
| Secondary Text | `#64748B` | Muted labels and descriptions |

- **Typography:** `Inter` or `Geist`, clear heading scale, readable body text.
- **Visual Style:** Airy, modern medical clinic aesthetic with generous whitespace, pill-shaped primary buttons (`rounded-full`), soft pastel icon badges, and `rounded-2xl` cards.
- **UX Standards:** Responsive across mobile, tablet, and desktop; every data-driven page must handle **loading**, **empty**, **error**, and **success** states.

---

## Target Folder Structure

```text
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                  # Homepage
│   │   ├── doctors/
│   │   │   ├── page.tsx              # Doctors listing (search/filter/sort/pagination)
│   │   │   └── [id]/page.tsx         # Doctor details & time-slot picker
│   │   └── (auth)/
│   │       ├── login/page.tsx
│   │       └── register/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx                # Protected dashboard shell (sidebar + topbar)
│       ├── patient/
│       │   ├── page.tsx              # Patient overview
│       │   ├── doctors/page.tsx      # Find doctors
│       │   ├── appointments/page.tsx # My appointments & cancel
│       │   ├── messages/page.tsx     # Private chat
│       │   └── profile/page.tsx      # My profile & settings
│       ├── doctor/
│       │   ├── page.tsx              # Doctor overview
│       │   ├── appointments/page.tsx # Approve / Reject / Complete
│       │   ├── slots/page.tsx        # Schedule / Time Slots CRUD
│       │   ├── patients/page.tsx     # Assigned patients list
│       │   ├── messages/page.tsx     # Private chat
│       │   └── profile/page.tsx      # Doctor profile & settings
│       └── admin/
│           ├── page.tsx              # Admin overview
│           ├── users/page.tsx        # User management (role / block)
│           ├── doctors/page.tsx      # Doctor verification & CRUD
│           ├── specialties/page.tsx  # Specialties CRUD
│           └── appointments/page.tsx # Platform appointments oversight
├── components/
│   ├── common/                       # Navbar, Footer, StatusBadge, EmptyState, Skeletons
│   ├── doctors/                      # DoctorCard, DoctorFilters, SlotPicker
│   ├── appointments/                 # BookingModal/Form, AppointmentCard, StatusActions
│   ├── chat/                         # ConversationList, ChatWindow, MessageBubble
│   └── dashboard/                    # Sidebar, Topbar, StatCard
├── hooks/                            # useAuth, useDoctors, useSlots, useAppointments, useChat
├── lib/
│   ├── axios.ts                      # Axios instance withCredentials: true + interceptors
│   └── validations/                  # Shared Zod schemas (auth, booking, slot, specialty)
├── providers/                        # QueryClientProvider, AuthProvider, ToastProvider
├── services/                         # API service functions per module
└── types/                            # TypeScript interfaces (User, Doctor, Slot, Appointment, Chat)
```

---

## Phase 0 — Project Bootstrap, Design System & Core Providers (`P0`)

**Goal:** Set up the Next.js App Router + TypeScript foundation, MediSlot visual theme, API client, and global providers.

### Tasks
1. **Initialize Next.js App Router Project**
   - Configure TypeScript, Tailwind CSS, ESLint, and Google Fonts (`Inter`/`Geist`).
   - Install dependencies: `axios`, `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `lucide-react`, `socket.io-client`.
2. **Design System & Shared UI Primitives**
   - Define MediSlot color variables in `globals.css` / Tailwind config (`#102C3A`, `#19B7A0`, `#F4F8FA`, `#FFFFFF`, `#64748B`, `#E8F5F2`).
   - Build reusable components in `components/common/`: `Button`, `Input`, `Card`, `Badge`, `LoadingSkeleton`, `EmptyState`, `ErrorBanner`, `Pagination`.
3. **API Client & Providers**
   - Create `lib/axios.ts` pointing to `NEXT_PUBLIC_API_URL` with `withCredentials: true`.
   - Set up `TanStack Query` provider and `AuthProvider` (fetches `GET /auth/me`, exposes `user`, `isLoading`, `logout`, `refetchUser`).

---

## Phase 1 — Public Website & Doctor Discovery (`P0` / `P1`)

**Goal:** Build the public-facing healthcare portal, doctor search/filtering, time-slot preview, and authentication pages.

### Tasks
1. **Public Layout & Homepage (`(public)/page.tsx`)**
   - Responsive Navbar (Brand logo, Find Doctors, Login/Register or Dashboard shortcut) and Footer.
   - Hero section with quick doctor search bar redirecting to `/doctors?search=...`.
   - Specialties grid, Featured Doctors section, How-It-Works (3-step time-slot booking), and Trust/Care section.
2. **Doctors Listing Page (`(public)/doctors/page.tsx`)**
   - Sync `search`, `specialty`, `sort`, and `page` with URL query parameters (`useSearchParams` / `useRouter`) for shareable & reload-safe URLs.
   - Fetch from `GET /doctors` via TanStack Query; render `DoctorCard` grid with loading, empty, and error states.
3. **Doctor Details & Time-Slot Selection (`(public)/doctors/[id]/page.tsx`)**
   - Display doctor qualifications, experience, specialty, bio, and verification badge.
   - Interactive **Date & Time Slot Picker** (`GET /doctors/:id/slots`) showing `Available` time slots grouped by date.
   - Clicking "Book Appointment" on a selected time slot opens the booking confirmation (or redirects unauthenticated users to `/login?redirect=/doctors/[id]`).
4. **Authentication Pages (`(auth)/login`, `(auth)/register`)**
   - Forms built with React Hook Form + Zod (`inline errors`, `disabled` submit state, loading spinner).
   - Google Sign-In button (`P1`) integrated with Google Identity Services sending ID token to `POST /auth/google`.
   - Post-login redirect to the intended URL or role-appropriate dashboard (`/patient`, `/doctor`, `/admin`).

---

## Phase 2 — Route Protection & Role Dashboard Shell (`P0`)

**Goal:** Enforce session-aware route protection and provide role-specific navigation layouts.

### Tasks
1. **Route Guard (`(dashboard)/layout.tsx` + `middleware.ts`)**
   - Redirect unauthenticated users to `/login?redirect=...`.
   - Verify role matches the route prefix (`/patient/*`, `/doctor/*`, `/admin/*`); redirect unauthorized roles cleanly.
2. **Dashboard Shell (`components/dashboard/`)**
   - Collapsible mobile drawer + fixed desktop sidebar in Primary Navy (`#102C3A`) with Healthcare Teal (`#19B7A0`) active states.
   - Topbar displaying user name, role badge, and logout button.

---

## Phase 3 — Patient Dashboard & Time-Slot Booking Flow (`P0`)

**Goal:** Allow patients to discover doctors, book appointments by selecting a time slot, track statuses, and manage their profile.

### Tasks
1. **Patient Overview (`patient/page.tsx`)**
   - Stat cards (Total, Upcoming, Pending, Completed appointments) backed by `/appointments/stats`.
   - Recent appointments table/cards with quick status badges.
2. **Time-Slot Booking Flow**
   - From `/patient/doctors` or `/doctors/[id]`, patient picks an available date & time slot, optionally enters `reason`, and submits `POST /appointments` via React Hook Form + Zod.
   - Handle `409 Conflict` gracefully (show toast/alert if another patient just booked that slot and refresh available slots).
3. **My Appointments (`patient/appointments/page.tsx`)**
   - List all patient bookings with status badges (`Pending`, `Approved`, `Rejected`, `Completed`, `Cancelled`).
   - Provide **Cancel Appointment** action (with confirmation dialog) for `Pending` / `Approved` bookings (`PATCH /appointments/:id/cancel`).
   - Quick "Message Doctor" link for active bookings.
4. **My Profile (`patient/profile/page.tsx`)**
   - Update name and avatar (`PATCH /users/me`).

---

## Phase 4 — Doctor Dashboard & Schedule Management (`P0`)

**Goal:** Enable doctors to manage their available date/time slots and process incoming appointment requests.

### Tasks
1. **Doctor Overview (`doctor/page.tsx`)**
   - Stat cards (Total, Pending Requests, Approved, Completed consultations) + recent requests.
2. **Schedule / Time Slots CRUD (`doctor/slots/page.tsx`)**
   - Create time slots (date, start time, end time) with Zod validation.
   - View slots grouped by date with `Available` vs `Booked` status indicators.
   - Edit or delete `Available` slots (disable edit/delete for `Booked` slots).
3. **Doctor Appointments (`doctor/appointments/page.tsx`)**
   - Filterable list of assigned appointments.
   - Action buttons per state: **Approve** / **Reject** on `Pending`; **Mark Completed** on `Approved`.
4. **Assigned Patients (`doctor/patients/page.tsx`) & Profile (`doctor/profile/page.tsx`)**
   - View list of patients who booked with this doctor.
   - Update permitted `doctorProfile` fields (bio, qualification, experience, specialty).

---

## Phase 5 — Admin Dashboard & Platform Controls (`P0` / `P1`)

**Goal:** Provide administrators with platform-wide oversight, user/role/block controls, doctor verification, and specialties management.

### Tasks
1. **Admin Overview (`admin/page.tsx`)**
   - Global stat cards (Total Users, Doctors, Patients, Appointments) backed by `GET /admin/stats`.
2. **User Management (`admin/users/page.tsx`)**
   - Searchable/paginated user table.
   - Change user role (`patient` / `doctor` / `admin`) and toggle `active` / `blocked` status.
3. **Doctor Verification & CRUD (`admin/doctors/page.tsx`)**
   - Verify pending doctors, create/edit doctor profiles, or deactivate doctors.
4. **Specialties CRUD (`admin/specialties/page.tsx`)**
   - Create, edit, activate/deactivate medical specialties.
5. **Appointment Oversight (`admin/appointments/page.tsx`)**
   - Read-only platform-wide appointment table with status filters.

---

## Phase 6 — Real-Time Patient–Doctor Messaging UI (`P2`)

**Goal:** Enable private, appointment-scoped real-time messaging between Patients and Doctors.

### Tasks
1. **Messaging Workspace (`patient/messages/page.tsx` & `doctor/messages/page.tsx`)**
   - Two-pane responsive layout: Conversation List (with appointment context, last message, unread count) + Active Chat Window.
   - Load message history via `GET /conversations/:id/messages`.
   - Connect `socket.io-client` with `withCredentials: true`, join selected conversation room, and append incoming `new_message` events in real time.
   - Auto-scroll to newest message and handle optimistic/validated message sending.

---

## Phase 7 — Responsive QA, Verification & Vercel Deployment (`P0` / `P1`)

**Goal:** Ensure production readiness, cross-device responsiveness, and complete documentation.

### Tasks
1. **UI & Functional Verification Checklist**
   - [ ] Mobile (375px), Tablet (768px), and Desktop (1280px+) layouts have no overflow or broken navigation.
   - [ ] Private routes survive page reload without breaking session state.
   - [ ] URL query params on `/doctors` persist search/filter/sort/page across reloads.
   - [ ] Full time-slot booking flow works end-to-end: Patient books slot → Doctor approves → Doctor completes (and slot cannot be double-booked).
   - [ ] Patient cancel releases the slot back to `Available`.
   - [ ] Real-time Patient–Doctor chat updates without page refresh.
2. **Deployment (Vercel)**
   - Configure `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`, and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in Vercel.
3. **Documentation (`README.md`)**
   - Document live URLs, project overview, role features, tech stack, `.env.example`, setup steps, and test accounts.
