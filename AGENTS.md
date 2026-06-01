# AGENTS.md

## Project Name

FixFlow — Smart Appliance Repair Service Marketplace

## Project Summary

FixFlow is a full-stack role-based appliance repair service marketplace. It has three main interfaces:

* Customer UI
* Provider UI
* Admin UI

The core workflow is:

```txt
Customer books a service
→ system finds eligible providers
→ provider receives a time-limited job offer
→ provider accepts/rejects
→ if provider does not respond, system offers job to next eligible provider
→ admin can monitor and manually control the process
```

This is not just a booking website. It is a service dispatch platform.

## Primary Goal

Build a scalable MVP that proves:

* Customer service booking
* Provider task acceptance
* Admin operation control
* Role-based access
* Category and area-based provider matching
* Timed provider acceptance
* Auto-reassignment when provider does not respond
* Booking status history

## Tech Stack

Use this stack unless explicitly instructed otherwise:

```txt
Next.js App Router
TypeScript
Supabase PostgreSQL
Supabase Auth
Supabase Storage
Supabase Realtime later
Prisma
Tailwind CSS
shadcn/ui
TanStack Table
React Hook Form
Zod
Vercel
Vercel Cron
```

## Main Product Documents

Before making major implementation decisions, read these files:

```txt
docs/PRD.md
docs/MVP.md
docs/DATABASE_SCHEMA.md
docs/USER_FLOWS.md
docs/DISPATCH_LOGIC.md
docs/API_CONTRACTS.md
```

If a requirement is unclear, follow this priority order:

```txt
1. AGENTS.md
2. docs/MVP.md
3. docs/PRD.md
4. docs/DISPATCH_LOGIC.md
5. docs/DATABASE_SCHEMA.md
6. docs/API_CONTRACTS.md
7. Existing codebase patterns
```

## Important Product Rule

Do not build unnecessary features before MVP completion.

Do not build these unless explicitly requested:

```txt
Online payment
Provider wallet
Commission withdrawal
Live GPS tracking
Native mobile app
Advanced chat
AI diagnosis
WhatsApp/SMS notification
Subscription plans
Coupons
Inventory
Invoice PDF
Multi-city operations
Corporate contracts
```

Focus only on the MVP workflow.

## User Roles

The system has three MVP roles:

```txt
CUSTOMER
PROVIDER
ADMIN
```

Future role:

```txt
SUPER_ADMIN
```

Role behavior:

```txt
CUSTOMER → /customer/dashboard
PROVIDER → /provider/dashboard
ADMIN → /admin/dashboard
```

All protected routes and backend actions must validate role access server-side. Do not rely only on hidden UI.

## Route Structure

Use this route structure:

```txt
src/app/
├── (public)/
│   ├── page.tsx
│   ├── services/
│   ├── login/
│   └── register/
│
├── customer/
│   ├── dashboard/
│   ├── book-service/
│   ├── bookings/
│   └── profile/
│
├── provider/
│   ├── dashboard/
│   ├── jobs/
│   ├── profile/
│   └── availability/
│
├── admin/
│   ├── dashboard/
│   ├── bookings/
│   ├── providers/
│   ├── customers/
│   ├── categories/
│   └── areas/
│
└── api/
```

## Feature Structure

Use feature-based organization.

```txt
src/features/
├── auth/
├── bookings/
├── dispatch/
├── providers/
├── customers/
├── categories/
├── areas/
├── notifications/
└── admin/
```

Each feature should contain related:

```txt
components/
actions.ts
queries.ts
schema.ts
types.ts
```

Use this pattern where useful, but do not over-engineer small features.

## Shared Folders

Use these shared folders:

```txt
src/components/
src/components/ui/
src/lib/
src/server/
src/db/
src/types/
```

## Coding Standards

Use TypeScript strictly.

Rules:

* Prefer server components where possible.
* Use client components only when interactivity is required.
* Use server actions or API routes for mutations.
* Validate all form inputs with Zod.
* Use React Hook Form for complex forms.
* Use Prisma for database access.
* Keep business logic out of UI components.
* Keep dispatch logic inside the dispatch feature.
* Keep database queries in `queries.ts`.
* Keep mutations in `actions.ts`.
* Keep validation schemas in `schema.ts`.

Do not use `any` unless there is no reasonable alternative.

## UI Standards

Use:

```txt
Tailwind CSS
shadcn/ui
lucide-react icons
TanStack Table for admin tables
```

Admin tables should support:

* Search
* Filter
* Status badges
* Row actions
* Pagination where needed

Use clean SaaS-style UI.

Important UI sections:

```txt
Customer dashboard
Provider dashboard
Admin dashboard
Booking status timeline
Provider job offer card
Admin dispatch history
```

## Authentication Rules

Use Supabase Auth.

Required behavior:

* Users must be logged in before accessing dashboards.
* Users must have a role.
* Users should be redirected based on role.
* Admin pages require `ADMIN`.
* Provider pages require `PROVIDER`.
* Customer pages require `CUSTOMER`.

Never trust client-side role checks alone.

Server-side role validation is required for:

```txt
Admin actions
Provider job actions
Customer booking actions
Dispatch actions
```

## Database Rules

Use Prisma with Supabase PostgreSQL.

Core tables:

```txt
users
customers
providers
service_categories
service_areas
provider_categories
provider_areas
bookings
booking_assignments
booking_status_history
notifications
```

Optional later tables:

```txt
reviews
payments
commissions
complaints
admin_notes
provider_earnings
invoices
```

Do not invent extra tables without a clear reason.

## Required Enums

Use enums for status values.

```txt
UserRole:
CUSTOMER
PROVIDER
ADMIN

BookingStatus:
PENDING
SEARCHING_PROVIDER
OFFERED_TO_PROVIDER
ACCEPTED
ON_THE_WAY
WORK_STARTED
COMPLETED
CANCELLED
ADMIN_INTERVENTION_REQUIRED
NO_PROVIDER_FOUND

AssignmentStatus:
PENDING
ACCEPTED
REJECTED
EXPIRED
CANCELLED

ProviderStatus:
PENDING_APPROVAL
APPROVED
SUSPENDED

ProviderAvailability:
AVAILABLE
BUSY
OFFLINE

NotificationType:
NEW_JOB_OFFER
JOB_ACCEPTED
JOB_REJECTED
JOB_EXPIRED
BOOKING_STATUS_UPDATED
ADMIN_INTERVENTION_REQUIRED
```

## Dispatch Logic Rules

The dispatch engine is the most important feature.

When a customer creates a booking:

```txt
1. Create booking.
2. Set booking status to SEARCHING_PROVIDER.
3. Find eligible providers.
4. Offer booking to first eligible provider.
5. Create booking_assignment.
6. Create provider notification.
7. Wait for provider response.
```

A provider is eligible if:

```txt
Provider is approved
Provider is available
Provider supports booking category
Provider covers booking area
Provider is not suspended
Provider does not have another active job
Provider has not already rejected/expired this booking
```

Provider sorting for MVP:

```txt
priority DESC
rating DESC
completedJobs DESC
createdAt ASC
```

Acceptance timeout:

```txt
60 seconds
```

If provider accepts:

```txt
booking_assignment.status = ACCEPTED
booking.status = ACCEPTED
booking.assignedProviderId = providerId
provider.availability = BUSY
```

If provider rejects:

```txt
booking_assignment.status = REJECTED
offer booking to next eligible provider
```

If provider does not respond before expiration:

```txt
booking_assignment.status = EXPIRED
offer booking to next eligible provider
```

If no provider is available:

```txt
booking.status = ADMIN_INTERVENTION_REQUIRED
create admin notification
```

## Background Job Rule

For MVP, expired assignments should be handled by:

```txt
Vercel Cron
→ Next.js API route
→ expireOldAssignments()
→ offerBookingToNextProvider()
```

Do not introduce Redis/BullMQ in the MVP unless explicitly requested.

Future upgrade can use:

```txt
Redis
BullMQ
Dedicated worker service
```

## Notification Rules

For MVP, use database notifications.

Required notification types:

```txt
Provider gets NEW_JOB_OFFER
Customer gets BOOKING_STATUS_UPDATED
Admin gets ADMIN_INTERVENTION_REQUIRED
```

Realtime can be added later with Supabase Realtime after database notification records are working.

## Booking Status History

Every important booking status change must create a history record.

Track:

```txt
bookingId
fromStatus
toStatus
changedByUserId
note
createdAt
```

This is important for admin audit and portfolio quality.

## Security Rules

Required:

* Server-side role checks
* Zod validation for all inputs
* Authorization checks for resource ownership
* Customer can only access own bookings
* Provider can only access offered/assigned jobs
* Admin can access all bookings
* Expired assignment cannot be accepted
* Suspended provider cannot receive or accept jobs
* Unapproved provider cannot receive jobs

Do not expose sensitive customer contact details to provider before job acceptance.

## Customer MVP Pages

Required pages:

```txt
/customer/dashboard
/customer/book-service
/customer/bookings
/customer/bookings/[id]
/customer/profile
```

Customer can:

* Create booking
* View own bookings
* View booking details
* Cancel pending/searching booking

## Provider MVP Pages

Required pages:

```txt
/provider/dashboard
/provider/jobs
/provider/jobs/[id]
/provider/profile
/provider/availability
```

Provider can:

* Complete onboarding
* Select categories
* Select areas
* Set availability
* View incoming job offer
* Accept/reject job
* Update job status

## Admin MVP Pages

Required pages:

```txt
/admin/dashboard
/admin/bookings
/admin/bookings/[id]
/admin/providers
/admin/providers/[id]
/admin/categories
/admin/areas
```

Admin can:

* View dashboard stats
* View all bookings
* View dispatch history
* Manually assign provider
* Reassign provider
* Approve provider
* Suspend provider
* Manage categories
* Manage service areas

## Server Actions / API Contracts

Follow `docs/API_CONTRACTS.md`.

Expected action groups:

```txt
Auth/User:
getCurrentUser()
requireRole()
updateUserProfile()

Customer:
createBooking()
getCustomerBookings()
getCustomerBookingDetails()
cancelBooking()

Provider:
getProviderJobOffers()
acceptJobOffer()
rejectJobOffer()
updateProviderAvailability()
updateJobStatus()

Admin:
getAdminDashboardStats()
getAllBookings()
getBookingDetails()
approveProvider()
suspendProvider()
assignProviderManually()
reassignProvider()
createServiceCategory()
updateServiceCategory()
createServiceArea()
updateServiceArea()

Dispatch:
findEligibleProviders()
createBookingAssignment()
offerBookingToNextProvider()
expireOldAssignments()
handleNoProviderFound()
```

## Environment Variables

Use `.env.local`.

Expected variables:

```txt
DATABASE_URL=
DIRECT_URL=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

NEXT_PUBLIC_APP_URL=
CRON_SECRET=
```

Never commit real secrets.

Provide `.env.example` with placeholder values.

## Commands

Use `pnpm`.

Expected commands:

```bash
pnpm install
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm prisma generate
pnpm prisma migrate dev
pnpm prisma db seed
```

If a command does not exist yet, add it to `package.json` when appropriate.

## Validation Before Finishing Any Coding Task

Before marking a task complete, run:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

If database schema changed, also run:

```bash
pnpm prisma generate
```

If migration is required, create a migration with:

```bash
pnpm prisma migrate dev
```

If tests exist, run:

```bash
pnpm test
```

Do not claim success if validation commands fail. Report the exact failing command and the reason.

## Git Rules

Use small, focused commits.

Commit style:

```txt
feat: add customer booking flow
feat: add provider dispatch assignment
fix: prevent expired assignment acceptance
docs: add MVP documentation
chore: configure prisma
```

Before committing:

```bash
git status
pnpm lint
pnpm typecheck
pnpm build
```

Then:

```bash
git add .
git commit -m "message"
```

Do not push unless explicitly requested.

## Implementation Order

Build in this order:

```txt
1. Project setup
2. Supabase + Prisma setup
3. Auth and roles
4. Database schema
5. Seed data
6. Customer booking flow
7. Provider profile and availability
8. Admin provider approval
9. Basic dispatch assignment
10. Provider accept/reject
11. Expired assignment handling
12. Admin manual assignment
13. Booking status history
14. Notifications
15. UI polish
16. Deployment
```

Do not build admin charts, payment, map, chat, or AI before the core dispatch flow works.

## MVP Completion Criteria

MVP is complete when:

```txt
Customer can create a booking
Provider can receive a matching job offer
Provider can accept/reject the job
Expired job offers move to the next provider
Admin can view and manually control bookings
Booking status history is recorded
All roles have protected dashboards
Project builds successfully
Project is deployed
README and case study are written
```

## Portfolio Quality Requirements

The project should be presented as:

```txt
A role-based appliance repair marketplace with smart provider dispatch, timed task acceptance, admin control, and scalable booking workflow.
```

Technical highlights to preserve:

```txt
Role-based access control
Relational database modeling
Provider matching algorithm
Timed assignment expiration
Auto-reassignment
Admin manual override
Booking status lifecycle
Audit/history tracking
```

## Do Not Do

Do not:

```txt
Use shared hosting architecture
Use WordPress
Use PHP/Laravel for this MVP
Use Firebase Firestore for core relational booking data
Build payment before dispatch
Build mobile app before web MVP
Skip server-side authorization
Hardcode user roles in UI only
Let providers accept expired assignments
Let unapproved providers receive jobs
Let customers access other customers' bookings
Let providers access unassigned bookings
```

## Communication Style for Codex Output

When completing a task, provide:

```txt
1. Files changed
2. What was implemented
3. Commands run
4. Validation result
5. Known limitations or next step
6. Git status
```

If validation fails, provide:

```txt
1. Failing command
2. Error summary
3. Likely cause
4. Suggested fix
```

