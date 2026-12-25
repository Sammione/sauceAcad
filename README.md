# Sauce Acad — Online Maths Tutoring Platform

Managed online maths tutoring agency connecting **UK & Canadian families** with **vetted Nigerian maths specialists** for 1-to-1 live lessons.

## Tech Stack
- **Frontend (`/web`)**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend (`/api`)**: Node.js, TypeScript, Fastify, Prisma ORM, PostgreSQL
- **Payments**: Flutterwave (GBP/CAD hosted checkout + NGN payouts)
- **Video & Notifications**: Google Calendar/Meet, Resend Email, WhatsApp Cloud API

## Local Setup
1. Copy `.env.example` to `.env` and fill in your keys.
2. Start PostgreSQL and Redis:
   ```bash
   docker-compose up -d
   ```
3. Run database migrations and seed demo data:
   ```bash
   cd api
   npm install
   npx prisma migrate dev --name init
   npm run db:seed
   npm run dev
   ```
4. Start the Next.js frontend:
   ```bash
   cd web
   npm install
   npm run dev
   ```

## Demo Accounts (Password: `Password123!`)
- **Admin**: `admin@sauceacad.com`
- **Tutor**: `chidi.tutor@sauceacad.com`
- **Parent**: `folake.parent@example.com`

## Deployment
- **Frontend (`/web`)**: Deploy to **Vercel** with Root Directory set to `web` and `NEXT_PUBLIC_API_URL` pointing to your API URL.
- **Backend (`/api`) + PostgreSQL**: Deploy `/api` to **Render**, **Railway**, or a **VPS** with a managed PostgreSQL database, running `npx prisma migrate deploy && npm run build && npm start`.
