# NurKin

**An interactive prototype of a family health record app for children with special needs, designed with input from a community organization that supports their families.**

NurKin explores how parents and caregivers could keep a child's medications, appointments, therapy goals and care team in one dashboard, so nothing important gets lost between doctors, therapists and specialists.

[Live Demo](https://nurkin.mahsa.website) · [Case Study](docs/NurKin-UX-Case-Study.pdf) · [Portfolio](https://www.mahsa.website/projects/nurkin)

---

## The Problem

Families caring for a child with special needs juggle a lot of information: several medications, frequent appointments, therapy goals and a large team of providers. That information usually ends up spread across notebooks, calendars and phone notes, which makes it hard to see the full picture or share it with the care team.

## The Prototype

NurKin is a working, clickable prototype of the experience. I took it from UX research and sketches through UI design, then built it in Next.js so the flows can be tried in a browser.

### Features shown in the prototype

- **Dashboard**: an overview of active medications, care team size, upcoming appointments and active therapy goals. The counts update as you add items.
- **Medications**: add medications with dosage, frequency and purpose.
- **Appointments**: add appointments with type, provider, date and time.
- **Therapy goals**: progress bars toward each target, with sliders to update progress.
- **Care team**: a list of doctors, therapists and specialists that you can add to.
- **Child profile**: an editable record with name, birth date, blood type, allergies and diagnoses.

### What is and isn't saved

> **The dashboard runs on sample data. Nothing you enter there is saved.**

- The dashboard's medications, appointments, therapy goals, care team and child profile come from sample data written into the page (`app/dashboard/page.tsx`).
- Changes you make are kept only in the browser's memory. **Refreshing the page brings back the original sample data.**
- **Nothing is saved to a database yet.** The Prisma schema includes tables for children, medications, appointments, therapy goals and visit notes, but the dashboard doesn't read from or write to them.
- **The database is used only for sign-in.**

## Sign-in

- Email and password sign-in through **NextAuth.js** with the **Credentials provider** (`app/api/auth/[...nextauth]/route.ts`).
- Passwords are stored as **bcrypt hashes** (via `bcryptjs`) in the SQLite `User` table and checked with `bcrypt.compare`.
- Sessions use NextAuth's JWT strategy. If you open the dashboard while signed out, the page sends you to `/login`.
- There's no sign-up yet. The only account is a **seeded demo account**:

| | |
| --- | --- |
| **Email** | `parent@example.com` |
| **Password** | `NurKinDemo2026` |

The same login works on the [live demo](https://nurkin.mahsa.website) and on a local install.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling & UI | Tailwind CSS 4, shadcn/ui, Lucide React |
| Authentication | NextAuth.js 4 (Credentials provider), bcryptjs |
| Database | Prisma 5, SQLite (used for sign-in only) |
| Deployment | Vercel |

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm

### 1. Clone and install

```bash
git clone https://github.com/mahsakhakpour/health-wellness.git
cd health-wellness
npm install
```

Installing `@prisma/client` generates the Prisma client. The `build` script also runs `prisma generate` before `next build`.

### 2. Database

The database URL is **set directly in `prisma/schema.prisma`**, not read from a `DATABASE_URL` environment variable:

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```

The repository already includes `prisma/dev.db`, with the migration applied and the demo account seeded, so you don't need a migration or seed step. The same file is bundled into the Vercel deployment (see `next.config.ts`).

To rebuild the database from scratch, run the command below. It deletes all data in `prisma/dev.db`, reapplies the migration and runs `prisma/seed.ts`:

```bash
npx prisma migrate reset
```

### 3. Environment variables

Create a `.env` file in the project root:

```env
NEXTAUTH_SECRET="a-long-random-string"
NEXTAUTH_URL="http://localhost:3000"
```

`NEXTAUTH_SECRET` signs the session token. You can generate one with `openssl rand -base64 32`.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). It redirects to `/login`, where you can sign in with the demo account.

### Other scripts

```bash
npm run build   # prisma generate && next build
npm run start   # serve the production build
npm run lint    # eslint
```

## Project Structure

```
app/
  page.tsx                       Redirects to /login
  login/page.tsx                 Sign-in form
  dashboard/page.tsx             Prototype dashboard (sample data, in-memory state)
  api/auth/[...nextauth]/        NextAuth.js route (Credentials provider)
  providers.tsx                  NextAuth SessionProvider
components/ui/                   shadcn/ui components
lib/utils.ts                     Class name helper
prisma/
  schema.prisma                  Data model and SQLite datasource
  migrations/                    Initial migration
  seed.ts                        Seeds the demo account and sample child record
  dev.db                         SQLite database (committed, pre-seeded)
types/next-auth.d.ts             Session type extensions
```

## Next Steps

- **Hosted database**: move from the bundled SQLite file to a hosted database such as Postgres, so data can be written in production.
- **Server-side APIs with ownership checks**: save dashboard data through server-side APIs that confirm the signed-in family owns each child record before reading or changing it.
- **Sign-up**: let new families create accounts instead of relying on the seeded demo account.
- **Login rate limiting**: limit repeated failed sign-in attempts to slow down password guessing.

## Case Study

- [Read the UX case study (PDF)](docs/NurKin-UX-Case-Study.pdf)
- [Project page on my portfolio](https://www.mahsa.website/projects/nurkin)

## My Role

I owned this project end to end: UX research, sketches, wireframes and UI design, then front-end development, authentication, database design and deployment.

## Author

**Mahsa Khakpour**, Design Engineer
[mahsa.website](https://www.mahsa.website) · [GitHub](https://github.com/mahsakhakpour)

---

© Mahsa Khakpour. All rights reserved. No part of this code, its designs, case study or other materials may be copied or used without my written permission.
