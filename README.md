# TutorHub — Campus Peer Tutoring App (CDO Campus)

TutorHub is a React Native (Expo + TypeScript) mobile app that lets USTP CDO students sign in, browse and filter peer tutoring sessions, book slots with schedule conflict checks, verify attendance within 200 meters of the room, and manage local reminders and profile photos.

**Course:** IT 313 – Mobile Programming (React Native)  
**Student:** Zild Jan F. Abuga-a (IT3R2)  
**Navigation Approach:** React Navigation 7 (`@react-navigation/native`, native stack, bottom tabs)

---

## Screenshots

| Login | Sessions | Session Details | My Bookings |
| :---: | :---: | :---: | :---: |
| ![Login](screenshots/login.png) | ![Sessions](screenshots/sessions.png) | ![Details](screenshots/details.png) | ![My Bookings](screenshots/bookings.png) |

---

## User Features

- **Account Sign-Up & Sign-In:** Register a new student account, log in, stay signed in across app restarts, and log out securely. Each student only sees their own bookings thanks to Supabase Row Level Security.
- **Browse, Search & Filter Sessions:** View all weekly tutoring sessions, search by subject or tutor name (case-insensitive), filter by category chips (`All`, `Programming`, `Math`, `Science`, `Languages`, `Business`), clear filters in one tap, and pull to refresh.
- **Book & Cancel Sessions:** Open any session to view tutor, schedule, and room details, then reserve a seat using a modal booking form with 10-digit Student ID and topic validation. Booked sessions display a **Booked** badge, update the **Bookings** tab badge automatically, and can be cancelled with a confirmation prompt.
- **Schedule Conflict Warnings:** Automatically flags sessions that overlap with an already-booked slot on the same day (`Conflict` badge on the list + yellow warning and **Book anyway** button on the booking modal).
- **200 m GPS Room Check-In:** Verify physical presence at the tutoring room using GPS coordinates and a haversine distance calculation. Check-in succeeds within 200 m (updating the status to **Checked in**) and displays the exact distance if the student is too far away.
- **Local Session Reminders:** Schedule a local notification showing the subject and room name, and tap again to cancel it.
- **Profile Photo Management:** Pick a square-cropped profile photo from the gallery or take one with the camera, with clean permission handling (`granted`, `denied`, and `blocked` with an **Open Settings** action).

---

## Tools Used

| Tool | Purpose in TutorHub |
| :--- | :--- |
| **Expo & TypeScript (strict)** | Mobile app runtime, project tooling, and strict static typing with the `@/` path alias. |
| **React Navigation 7** | Root native stack, Auth stack, 3-tab bottom bar, typed route params, and modal booking screen. |
| **Zustand + AsyncStorage** | Lightweight persisted client state for search/category filters and profile photo/reminder IDs. |
| **TanStack Query** | Server-state fetching, caching, pull-to-refresh, loading/error/Retry views, and mutation invalidation. |
| **Supabase (PostgreSQL + Auth + RLS)** | Hosted database for `sessions` and `bookings`, email/password accounts, and Row Level Security. |
| **expo-image-picker** | Square-cropped profile photo selection from the photo library or camera. |
| **expo-location** | Reads foreground GPS coordinates on demand for 200 m room check-in. |
| **expo-notifications** | Schedules and cancels local session reminders. |
| **Jest & React Native Testing Library** | Automated unit tests, component tests, and mocked screen tests. |
| **GitHub Actions & EAS Build** | Continuous type-check/test workflow on push and standalone Android preview APK builds. |

---

## Navigation Structure & Route Params

Built with **React Navigation 7**. `RootNavigator` displays `SplashScreen` until both the Supabase Auth session and persisted Zustand filter store finish loading, then switches automatically based on auth state (never navigated manually):

- **Signed Out (`AuthStack`)**
  - `Login`
  - `Register`
- **Signed In (`AppStack`)**
  - `Tabs` (Bottom Tabs — header hidden on parent stack)
    - `Sessions` (Header: `TutorHub`)
    - `MyBookings` (Tab label: `Bookings`, live `tabBarBadge` hidden at `0`)
    - `Profile`
  - `SessionDetails` — Route param: `{ sessionId: number }` (header title dynamically set to the session's subject)
  - `BookSession` — Route param: `{ sessionId: number }` (`presentation: 'modal'`)

---

## Where State Lives & Why

- **AuthContext (`src/context/AuthContext.tsx`):** Holds the current Supabase `session` and `loading` state and exposes a guarded `useAuth()` hook so `RootNavigator` and `ProfileScreen` react immediately to sign-in/sign-out without prop drilling.
- **Zustand + AsyncStorage (`src/store/useFilterStore.ts`, `src/store/useProfileStore.ts`):** Holds client UI preferences (`query`, `category` under `tutorhub:filter:v1`, and `photoUri`/`reminders` under `tutorhub:profile:v1`) read via atomic selectors so filters and profile photos survive app restarts.
- **TanStack Query (`src/hooks/useSessions.ts`, `useBookings.ts`, `useBookSession.ts`):** Manages server data (`['sessions']` and `['bookings']`) because it lives in Supabase and needs caching (`staleTime`), loading/error/Retry handling, and automatic UI updates via query invalidation on book, cancel, and check-in mutations.

---

## Innovation Features

1. **Schedule Conflict Check (F21 — Required):**  
   Implemented as a pure, unit-tested function `hasConflict(candidate, bookedSessions)` in `src/utils/hasConflict.ts`. Two sessions conflict only if they are on the same `day` and satisfy `candStart < bEnd && candEnd > bStart`. Back-to-back touching slots (such as `15:00–16:30` and `16:30–18:00`) do **not** conflict. Conflicting sessions show a red **Conflict** label on the `Sessions` list and display a yellow warning banner naming the conflicting session + a **Book anyway** button on `BookSessionScreen`.
2. **Own Enhancements (F22):**
   - **Weekday-Grouped My Bookings (`SectionList`):** `MyBookingsScreen` groups the student's booked sessions into sections ordered chronologically from `Mon` to `Sat`, making weekly schedules easier to scan at a glance.
   - **Automated CI Workflow:** `.github/workflows/ci.yml` runs `npx tsc --noEmit` and `npm test -- --ci` automatically on every push and pull request.

---

## How to Run Locally

1. Clone the repository and install dependencies:
   ```bash
   npm install

## Preview Build (Android APK)

https://expo.dev/accounts/cokezero66/projects/IT313_Abuga-a_ZildJan_TutorHub/builds/2179b8e3-a3b4-496f-a052-c115080a1c3f


