# Phase 1 Progress (Frontend Only)

## Stack
Next.js 15 (App Router) · React 19 · TS strict · Tailwind 3 · Zod · React Hook Form · lucide-react

## Decisions
- Route-based i18n: /en/*, /hi/* (middleware redirects; cookie NEXT_LOCALE remembers choice)
- Dictionaries: src/i18n/dictionaries/{en,hi}.ts (hi is typed against en -> missing keys fail typecheck)
- Dynamic content (practice areas, posts) = { en, hi } LocalizedText in src/mocks, served later by /api/v1
- Server Components by default; client only for Header, LanguageSwitcher (+ forms/dashboard later)

## DONE (Batch 1 + 2: about, practice-areas(+slug), consultation form (zod+RHF, mock service), contact, privacy, terms, disclaimer; texts in src/i18n/pages.ts)
## DONE (Batch 1)
config files, design tokens, globals.css, i18n core, middleware, UI primitives (Button, Container, Section, SectionHeading, PracticeIcon),
Header (mobile drawer), Footer, LanguageSwitcher, locale layout (fonts, SEO metadata), 404, Homepage (all 7 sections)

## PENDING (in order)
2. Remaining public pages: insights (+[slug], search, categories), problem-finder, legal-query (file UI)
3. Auth UI: login, register, forgot/reset password, verify email, protected-route structure (mock)
4. Admin dashboard (13 sections, responsive sidebar, mock data)
5. Learning platform placeholders (courses, student dashboard, etc.)
6. PWA: manifest, sw.js, offline page, install prompt, icons
7. Notifications UI + services; API client + services + docs/API_REQUIREMENTS.md
8. Responsive QA at all viewports, README/setup

## Known
- Links to pending pages 404 until batch 2+ (intentional, temporary)
- next/font/google needs internet at build time (not testable in my sandbox; typecheck passes)

## Batch 3 DONE
types/api.ts (ApiErrorBody, Paginated, Blog*), lib/api-client.ts (USE_MOCKS flag, apiRequest, ApiError), mocks/blog.ts, services/blog.ts,
/insights (search + category filter, GET form), /insights/[slug] (author, reading time, related), mocks/problem-finder.ts, /problem-finder (client tree w/ back/restart)

## Batch 4 DONE
/legal-query (components/forms/legal-query-form.tsx; lib/upload-rules.ts: 5 files, 10MB, pdf/jpg/png/docx; files held in memory only), services/legal-query.ts,
auth: /login /register /forgot-password /reset-password /verify-email (components/auth/auth-forms.tsx), AuthProvider (mock sessionStorage session, no passwords),
RequireAuth(roles) wrapper, services/auth.ts (mock; admin@/student@ email prefixes pick role), lib/auth-schemas.ts, i18n/ui-strings.ts (auth + query EN/HI), components/forms/field.tsx
Login redirects ADMIN->/admin, STUDENT->/student (these routes not built yet => temporary 404)

## REMAINING FRONTEND (exact next task = #1)
1. Admin dashboard under /admin wrapped in <RequireAuth roles={['ADMIN','ADVOCATE']}>: 13 sections (overview, consultations, queries, clients, blog, practice areas, case studies, files, notifications, users, site content, language settings, profile),
   responsive sidebar->drawer, tables->cards on mobile, status badges, search/filter, pagination, dialogs, loading/empty/error states, mock data in mocks/admin.ts
2. Learning: /courses, /courses/[slug], /student (dashboard, recorded lessons, live classes, progress, profile, community) wrapped in RequireAuth(['STUDENT','ADMIN'])
3. PWA: app/manifest.ts, icons in public/icons, public/sw.js (no caching of /api or authenticated data), /offline page, install prompt, SW registration
4. Notifications: centre (read/unread), preferences, permission flow (never on load), services/push.ts mock; show header bell
5. Header: add login/account/logout state (useAuth); remaining admin/learning/notification i18n strings
6. docs/API_REQUIREMENTS.md, complete types/api.ts + services for all domains (users, files, practice areas, admin, notifications, push, courses, lessons)
7. Responsive QA pass, final report
Known: npm run build untested (fonts need internet); no browser testing yet

# ===== PHASE 2 (backend, apps/api) — started at user's request, frontend remainder paused =====
## Backend Batch B1 DONE
NestJS 10 scaffold, docker-compose (Postgres16 + RabbitMQ3.13, passwords from env, none in source), .env.example,
FULL Prisma schema for all domains (users, refresh/auth tokens, practice areas, blog, consultations, legal queries, files, notifications, prefs, push subs, courses, lessons, enrollments),
global /api/v1 prefix, helmet, CORS allow-list, ValidationPipe(whitelist), error filter = frontend ApiErrorBody shape, throttler (100/min global; stricter on auth),
global AuthGuard (JWT access, @Public/@Roles), AuthModule: register, login, refresh (rotation + reuse detection), logout, me, forgot/reset (revokes all sessions), verify-email, resend; argon2id; web httpOnly cookie, mobile via header x-client: mobile; Swagger at /api/docs (non-prod), /health.
VERIFIED: schema+code written; tsc has ONLY 4 errors, all "Prisma client not generated" (sandbox cannot download Prisma engines). Run `npx prisma generate` locally.
NOT YET RUN: migrations, app boot, tests (needs Postgres).

## Backend Batch B2 DONE
practice-areas (public GET list/:slug; admin CRUD /admin/practice-areas), blog (GET /blog-posts?q&category&page&pageSize, /:slug, /:slug/related, /blog-categories; admin CRUD /admin/blog-posts) — responses match frontend {en,hi} contracts,
POST /consultation-requests + POST /legal-queries (public, throttled 5/min, issue validated vs practice-area slugs|'other', phone->E.164, consentAt+policyVersion stored),
admin list/get/patch for both (/admin/consultation-requests, /admin/legal-queries; status+search+pagination), prisma/seed.ts (admin ONLY from SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD env; 10 practice areas; 3 blog categories)
CONTRACT NOTES: frontend legal-query sends `fileCount` (accepted+ignored; real files go via B3 upload-url flow). Response uploadedFileCount is 0 until B3. Frontend consultation `issue` = practice-area slug|'other' (kept).
## Backend REMAINING (exact next task = B3)
B3 files: Cloudflare R2 (S3 API) presigned PUT/GET, owner/role checks, type+size enforcement, private bucket
B4 RabbitMQ topology (exchange, retry+DLQ queues, idempotent dedupeKey) + notification workers + notifications API + prefs
B5 Web Push (VAPID) subscribe/unsubscribe/delivery, prune dead endpoints (410)
B6 admin dashboard APIs (stats, lists, users), courses/lessons/enrollments APIs
B7 tests (unit + e2e), Dockerfile, backup/restore scripts + guide, docs: env vars, endpoints, deployment, frontend integration

## Backend Batch B2.5 DONE (dynamic content, per client's catalogue)
SiteContent (keys: settings, home, about, privacy, terms, disclaimer; bilingual JSON) + FaqItem tables.
Public: GET /site-content, GET /faqs. Admin (ADMIN|ADVOCATE): PUT /admin/site-content/:key, FAQ CRUD /admin/faqs.
Seed now = client's 9 services (Anupam Dwivedi, High Court Advocate, 7755876395, aanupamdubey96@gmail.com), site content, 3 FAQs, 2 blog categories; admin from env only (dev min 8 chars, prod min 12).
NEXT: frontend -> read site-content/practice-areas/faqs from API (light cream/navy/gold theme per client catalogue), then admin dashboard screens to edit all of it. Then B3 files (MinIO instead of R2), B4.. etc.

## Frontend<->Backend connection DONE (this batch)
lib/api-client.ts: real API by default (NEXT_PUBLIC_USE_MOCKS=true for demo), in-memory access token, auto refresh on 401 via httpOnly cookie, network errors -> ApiError(status 0), 204 handled, friendlyError().
Dynamic from API: site name/phone/email/address (header+footer+contact), hero text, about, privacy/terms/disclaimer, practice areas (home/list/detail/consultation+query dropdowns), FAQs, blog preview.
Error handling: [locale]/error.tsx boundary, form errors show friendlyError(); layout degrades gracefully if API is down; pages throw -> boundary.
Auth is real (login/register/forgot/reset/verify -> /auth/*). Layout is force-dynamic (build needs no API).
NEXT (admin dashboard batch): /admin shell with sidebar (RequireAuth ADMIN|ADVOCATE) + screens to edit: site settings, home/about/legal text, practice areas (+icon), FAQs, blog, consultations/queries inbox. PICTURES: needs backend image-upload endpoint (admin-only, jpg/png/webp <=5MB, magic-byte check, public /uploads) + frontend image fields (logo, hero, service/blog cover). Not built yet.

## Admin dashboard DONE
Backend: POST /admin/uploads/image (ADMIN|ADVOCATE, jpg/png/webp via magic bytes, <=5MB, uuid names, SVG rejected), GET /uploads/:name (public, immutable cache, path-traversal safe), helmet CORP cross-origin, UPLOAD_DIR env.
Frontend /[locale]/admin/* (RequireAuth ADMIN|ADVOCATE; sidebar desktop, collapsible menu mobile; nav labels EN/HI, forms have EN+HI fields):
 overview (counts), inbox (consultations+queries: status, private notes, filter, pagination), site (logo, name, designation, tagline, phone, email, address, hero text+picture, About), services (CRUD, icon picker), faqs (CRUD), blog (draft/publish, categories from seed), legal pages (privacy/terms/disclaimer sections).
Public site shows logo + hero picture when set.
NOT YET: picture fields for services/blog covers (needs schema change), blog category management, user management, private document uploads (B3), notifications/push (B4/B5), PWA, learning platform, tests, backups guide.
Admin screen labels other than nav are English-only.

## Covers + change password DONE
Schema: PracticeArea.imageUrl, BlogPost.coverUrl (nullable). Both validated against UPLOAD_RE (only /uploads/<uuid>.jpg|png|webp from our own upload endpoint). '' clears the picture.
POST /auth/change-password {currentPassword,newPassword}: verifies current, revokes ALL sessions, returns fresh tokens (device stays signed in). Throttled 5/min.
Admin: picture field in Services + Blog editors; /admin/account (change password). Public: pictures shown on service list/detail and blog list/detail.
RUN: npx prisma migrate dev --name add_covers  (if init migration already applied)
NEXT = B3 private documents (MinIO, S3 API): presigned PUT/GET, owner/role checks, type+size limits, private bucket, link files to legal queries; frontend legal-query form uploads after query creation.

## B3 DONE: private legal documents (self-hosted MinIO, S3 API)
POST /legal-queries now returns one-time uploadToken (30 min, stored hashed). Public: POST /legal-queries/:id/files/upload-url (token+name+mime+size -> presigned PUT, 10 min), POST .../files/:fileId/complete (server re-checks real size + magic bytes in storage, deletes + rejects mismatches). Admin: GET /admin/files/:id/download-url (5 min signed GET, attachment, audit-logged).
Types: pdf/jpg/png/docx, 5 files, 10MB (src/common/upload-limits.ts). Storage is lazy-configured: API still boots without S3_* vars (file endpoints return 503).
docker-compose adds minio + minio-init (creates PRIVATE bucket, anonymous access none, CORS from CORS_ORIGINS). Needs S3_ACCESS_KEY / S3_SECRET_KEY in shell.
Frontend: legal-query form uploads after query creation, reports failed files; admin inbox lists attachments with Download.
RUN: npx prisma migrate dev --name add_covers_and_files
LIMITS (be aware): PUT size is verified AFTER upload (object deleted if wrong); no antivirus scan; abandoned unfinished uploads are not auto-cleaned yet.
NEXT: B4 RabbitMQ topology + notification workers + notifications API/prefs, B5 Web Push (VAPID), B6 users mgmt + courses/lessons + stats, B7 tests + Dockerfile + backups/restore + docs. Frontend: PWA, notification UI, learning UI.
