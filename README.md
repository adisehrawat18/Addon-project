# STAGEPRESS — Editorial Event Architecture & Registration Platform

**StagePress** is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) event management, landing page studio, and free-ticketing platform built from scratch for the Addon Shareware Private Limited hiring assignment.

Instead of a generic SaaS template, StagePress uses a **Swiss Broadsheet / Neo-Print Editorial** design language—high-contrast carbon ink borders, warm archival paper (`#F4F1EA`), vermilion signal accents (`#FF3B1D`), tabular numeric telemetry, and a live split-screen Landing Page Architect with 3 switchable visual themes.

---

## 1. Tech Stack & Rationale

| Layer | Technology | Why This Choice |
| :--- | :--- | :--- |
| **Database** | **MongoDB + Mongoose** (`mongodb-memory-server` fallback in dev) | Event landing pages have user-ordered, polymorphic sections (`about`, `schedule`, `speakers`, `sponsors`, `venue`, `faqs`, `contact`), and every event defines its own dynamic registration form schema (`formFields`) and custom answers (`responses`). MongoDB stores nested page blueprints and dynamic form schemas cleanly without rigid EAV joins, while still enforcing Mongoose validation, compound indexes, and atomic seat decrements. |
| **Backend API** | **Node.js + Express.js** | Lightweight REST API with strict server-side multi-tenant ownership checks (`event.organizationId === req.org._id`), `HttpOnly` JWT cookie auth, Helmet security headers, rate limiting, and Multer file uploads. |
| **Frontend** | **React 19 + Vite + React Router** | Fast SPA studio experience where the **exact same `LandingPageRenderer` component** powers both the live Desktop/Tablet/Mobile Studio preview and the public `/event/:slug` page—guaranteeing zero visual drift before publishing. |
| **Email & Tickets** | **Nodemailer + `qrcode` + HTML5 Canvas** | Dispatches formatted HTML confirmation emails (via SMTP if configured, or automatic Sandbox Outbox logged in MongoDB so reviewers can inspect rendered emails immediately) and generates scannable QR tickets downloadable as PNGs. |

---

## 2. Database Schema & ER Diagram

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : "creates & owns"
    ORGANIZATION ||--o{ REGISTRATION : "receives"
    EVENT ||--o{ REGISTRATION : "collects"
    EVENT ||--o{ EMAIL_LOG : "triggers"
    REGISTRATION ||--o| EMAIL_LOG : "references"

    ORGANIZATION {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logoUrl
        string description
        boolean isActive
    }

    EVENT {
        ObjectId _id PK
        ObjectId organizationId FK
        string name
        string slug UK
        string category
        date date
        string mode
        object media "banner, logo, gallery[], promoVideoUrl"
        object landingPage "template, theme, hero, sections[]"
        array formFields "10 dynamic field types + validation rules"
        array ticketCategories "name, quantity, registeredCount, perks[]"
        number maxRegistrations
        number totalRegistrations
        date registrationStartDate
        date registrationEndDate
        string status "draft|published|closed|cancelled|taken_down"
    }

    REGISTRATION {
        ObjectId _id PK
        string registrationId UK "e.g. STG-2026-A7K9X2"
        ObjectId eventId FK
        ObjectId organizationId FK
        ObjectId ticketCategoryId
        string ticketCategoryName
        string participantName
        string participantEmail
        string participantPhone
        array responses "submitted dynamic field values"
        array uploadedFiles "participant file attachments"
        string qrPayload
        boolean checkedIn
        string emailStatus "sent|sandbox|failed"
    }

    ADMIN {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role
    }

    EMAIL_LOG {
        ObjectId _id PK
        string registrationId
        ObjectId eventId FK
        string to
        string subject
        string html
        string mode "smtp|sandbox"
    }
```

### Atomic Seat Capacity Enforcement
To prevent race-condition overselling when two visitors submit simultaneously for the final remaining seat, registration executes a single atomic conditional MongoDB `findOneAndUpdate`:
- Verifies `status === 'published'`
- Verifies `totalRegistrations < maxRegistrations`
- Uses `$elemMatch` on `ticketCategories` (`registeredCount < quantity`)
- Atomically increments both `totalRegistrations` and `ticketCategories.$.registeredCount` in one document lock.

---

## 3. Local Setup Instructions

### Prerequisites
- **Node.js** `>= 20.x` (tested on Node `24.x`)
- **npm** `>= 10.x`
- *(Optional)* **MongoDB** local instance or **MongoDB Atlas URI**. If `MONGODB_URI` is left blank in `.env`, StagePress automatically boots a local `mongodb-memory-server` instance and seeds demo data so the entire app works out of the box!

### Installation & Running
1. **Install dependencies** (root, server, and client):
   ```bash
   npm install
   npm run install:all
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to add your `MONGODB_URI`, `JWT_SECRET`, and optional `SMTP_*` credentials (leave `SMTP_*` empty to use the built-in Sandbox Email Outbox).

3. **Run the unified single website** (Express serves both the React SPA and API on `:5000`, with Vite watch rebuilds):
   ```bash
   npm run dev
   ```
   - **Unified Website**: `http://localhost:5000`
   - **Health Check**: `http://localhost:5000/api/health`
   - *(Optional Vite HMR split-server mode: `npm run dev:split` runs API on `:5000` + HMR client on `:5173`)*

4. *(Optional)* **Seed sample data manually** (when using an external MongoDB / Atlas database):
   ```bash
   npm run seed
   ```

5. **Run automated backend integration & security tests**:
   ```bash
   npm test
   ```

---

## 4. Test & Demo Credentials

When `AUTO_SEED=true` (enabled by default on empty DB in development):

| Role | Login Page | Email | Password |
| :--- | :--- | :--- | :--- |
| **Demo Organization** | `/login` | `demo@addonshareware.com` | `Demo@2026!` |
| **Second Organization** | `/login` | `events@kinetix.org` | `Demo@2026!` |
| **Platform Admin (Bonus)** | `/admin/login` | `admin@stagepress.io` | `Admin@Stage2026!` |

> Both login pages also provide a convenient **1-click Fill Demo Credentials** button for rapid testing.

---

## 5. Features Completed & Bonus Implementations

### Core Modules (1–9 + 11)
- [x] **1. Organization Registration & Auth**: Sign-up with logo upload, phone, description; bcryptjs password hashing; `HttpOnly` cookie JWT auth; strict server-side multi-tenant isolation (`403` on cross-org event/registration access).
- [x] **2. Organization Dashboard**: Total events, active published events, total registrations, capacity stats, upcoming vs. past events tabs, recent registrations stream, and quick create CTA.
- [x] **3. Event Creation**: Full basic metadata, date/time, online/offline/hybrid modes, venue & stream info, organizer & contact details, banner & logo uploads.
- [x] **4. Landing Page Builder**: Live split-screen Desktop/Tablet/Mobile preview + full-screen preview modal; editable hero headings/highlights/CTA; custom colors, font pairings, hero layouts; all 7 modular sections (`About`, `Schedule`, `Speakers`, `Sponsors`, `Venue`, `FAQs`, `Contact`) with add, remove, visibility toggle, and Up/Down reordering.
- [x] **5. Dynamic Registration Form Builder**: All 9 core field types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), mandatory/optional toggle, 1-click field presets, custom options, client + server validation.
- [x] **6. Ticket Categories & Capacity**: Multiple free categories, per-tier seat limits, event-wide `maxRegistrations` cap, registration start/end window, live remaining seats display, automatic closure when full or expired.
- [x] **7. Publishing & Public Link**: Unique readable `/event/:slug` URLs with automatic collision suffixing, unauthenticated visitor access, publish/unpublish/close/cancel/delete actions.
- [x] **8. Participant Registration**: Atomic seat reservation, unique `STG-YYYY-XXXXXX` registration ID, confirmation page, Nodemailer email dispatch (SMTP + built-in inspectable Sandbox Outbox).
- [x] **9. Event Management Dashboard**: Per-event stats, category breakdown bars, participant roster table, search (name/email/phone/ID), filter (ticket category & date range), full participant detail modal, formula-safe CSV export.
- [x] **11. UI/UX & Accessibility**: Responsive mobile-to-desktop layouts, semantic native `<dialog>` modals, `:user-invalid` after-interaction form validation, loading skeletons, empty states, skip links, and keyboard accessibility.

### Bonus Features Implemented
- [x] **3 Distinct Landing Page Templates**: *Swiss Broadsheet*, *Midnight Kinetic*, and *Botanical Atelier*.
- [x] **Drag-and-Drop Section Reordering** alongside accessible Up/Down buttons.
- [x] **Multiple Event Gallery Images & Promotional Video Embed** (YouTube / Vimeo / MP4).
- [x] **File Upload Field Type** in Dynamic Form Builder + **Custom Validation Rules** (`minLength`, `maxLength`, `min`, `max`).
- [x] **Downloadable QR Pass (PNG + Print)** + **Event Check-In Verification** by Registration ID inside the Event Management Dashboard.
- [x] **Registrations-Over-Time Chart** (daily SVG bar chart with accessible data description).
- [x] **Platform Owner Admin Panel** (`/admin/login` & `/admin`): global KPIs, activate/deactivate organizations, take down/restore events.
- [x] **Automated Backend API & Security Tests** (`node --test` + `supertest`).

### Live Deployment & Cloud Architecture
- **Live URL**: [https://stagepress-events.vercel.app](https://stagepress-events.vercel.app)
- **Vercel Serverless Deployment**: Configured via `vercel.json` and `api/index.mjs`, serving the Vite React bundle from `client/dist` alongside the Express API on a single origin, backed by **MongoDB Atlas**.

### Known Limitations / Notes
- **File Uploads**: Uses local disk (`server/uploads`) in local dev and persists uploaded images/participant documents in MongoDB (`FileAsset`) on Vercel Serverless so uploads survive stateless invocations without external S3/Blob keys.
- **Email Delivery**: Uses SMTP when configured in `.env`, and automatically falls back to the built-in Sandbox Email Outbox (`EmailLog`) with live preview in the UI when SMTP credentials are omitted.

---

## 6. Assumptions Made

1. **Free Registrations & Ticket Cap Relationship**: Ticket categories allow organizers to allocate quotas per tier (e.g., 120 General + 60 Student + 20 VIP), while `maxRegistrations` acts as an overall venue cap. Registration succeeds only when **both** the chosen tier has seats left AND `totalRegistrations < maxRegistrations`.
2. **Primary Contact Fields in Dynamic Forms**: Organizers can customize any form fields; if a form includes email/name/phone fields, StagePress automatically indexes them for confirmation email delivery and dashboard search. On submission, a valid email is enforced so every attendee receives a confirmation pass.
3. **Owner Preview Behavior**: Unpublished (`draft`) events return `404` to anonymous visitors, while the authenticated owning organization can open `/event/:slug` to preview the live route directly (annotated with an "Owner Draft Preview" banner).
4. **Email Delivery Without External SMTP**: When `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` are omitted in `.env`, Nodemailer runs in JSON sandbox mode and persists the rendered HTML confirmation email in `EmailLog`, allowing immediate inspection via the **"Inspect Confirmation Email"** button on the confirmation page.
