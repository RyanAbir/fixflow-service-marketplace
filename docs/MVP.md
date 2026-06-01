# FixFlow — MVP Scope

## 1. MVP Goal

FixFlow MVP will prove the core marketplace workflow:

> Customer books an appliance repair service → system finds an eligible provider → provider accepts/rejects within a time limit → admin monitors and controls the booking.

The MVP should focus on the dispatch engine, role-based dashboards, and booking lifecycle. It should not try to become a full Sheba.xyz clone in version one.

## 2. MVP Product Summary

FixFlow is a role-based appliance repair service marketplace with three main interfaces:

* Customer UI
* Provider UI
* Admin UI

The main feature is a smart booking dispatch system where providers receive time-limited job offers. If one provider does not accept, the system automatically offers the booking to the next eligible provider.

## 3. MVP Users

## 3.1 Customer

Customer can:

* Register/login
* Create service booking
* View booking status
* View assigned provider after acceptance
* Cancel pending booking

## 3.2 Provider

Provider can:

* Register/login
* Create provider profile
* Select service categories
* Select service areas
* Set availability
* View incoming job offer
* Accept/reject job
* Update assigned job status

## 3.3 Admin

Admin can:

* Login
* View dashboard stats
* Manage bookings
* Manage providers
* Approve/suspend providers
* Manage categories
* Manage service areas
* Manually assign/reassign provider

## 4. MVP Features

## 4.1 Authentication and Roles

Required:

* User signup/login
* Role-based user system
* Protected routes
* Role-based redirects

Roles:

```txt
CUSTOMER
PROVIDER
ADMIN
```

Redirect rules:

```txt
CUSTOMER → /customer/dashboard
PROVIDER → /provider/dashboard
ADMIN → /admin/dashboard
```

## 4.2 Customer Features

### Customer Dashboard

Show:

* Total bookings
* Pending bookings
* Active booking
* Completed bookings
* Recent bookings

### Book Service Page

Customer can submit:

* Service category
* Appliance type
* Problem description
* Area
* Full address
* Preferred date
* Preferred time
* Optional image upload later

### Customer Bookings Page

Customer can see:

* Booking ID
* Service name
* Status
* Created date
* Assigned provider if accepted

### Booking Details Page

Show:

* Booking status
* Service category
* Problem description
* Address
* Preferred schedule
* Assigned provider
* Booking timeline
* Cancel button if booking is still pending/searching

## 4.3 Provider Features

### Provider Onboarding

Provider must add:

* Full name
* Phone number
* Service categories
* Service areas
* Availability status

Default provider status:

```txt
PENDING_APPROVAL
```

Provider cannot receive jobs until admin approves them.

### Provider Dashboard

Show:

* Availability toggle
* Incoming job offer
* Active job
* Completed jobs count
* Recent job history

### Incoming Job Offer

Provider can see:

* Service category
* Customer area
* Problem description
* Preferred time
* Countdown timer
* Accept button
* Reject button

Provider should not see full customer contact details before accepting.

### Provider Job Status Update

Provider can update status:

```txt
ACCEPTED
ON_THE_WAY
WORK_STARTED
COMPLETED
```

## 4.4 Admin Features

### Admin Dashboard

Show:

* Total bookings
* Pending bookings
* Active jobs
* Completed jobs
* Cancelled bookings
* Total customers
* Total providers
* Providers pending approval
* Bookings needing admin intervention

### Booking Management

Admin can:

* View all bookings
* Filter by status
* Filter by category
* Filter by area
* View booking details
* View dispatch history
* Manually assign provider
* Reassign provider
* Cancel booking

### Provider Management

Admin can:

* View all providers
* Approve provider
* Suspend provider
* View provider categories
* View provider areas
* View provider job history
* Set provider priority

### Category Management

Admin can:

* Create service category
* Edit service category
* Activate/deactivate category
* Set base price
* Set inspection charge

### Service Area Management

Admin can:

* Create service area
* Edit service area
* Activate/deactivate area

## 5. MVP Dispatch Engine

This is the most important MVP feature.

## 5.1 Dispatch Trigger

Dispatch starts when customer creates a booking.

Initial booking status:

```txt
SEARCHING_PROVIDER
```

## 5.2 Eligible Provider Rules

A provider is eligible if:

* Provider is approved
* Provider is available
* Provider supports the booking category
* Provider covers the booking area
* Provider is not suspended
* Provider does not already have an active job
* Provider has not already rejected or expired this booking

## 5.3 Provider Sorting

For MVP, sort eligible providers by:

```txt
priority DESC
rating DESC
completedJobs DESC
createdAt ASC
```

## 5.4 Assignment Flow

1. Customer creates booking.
2. System finds eligible providers.
3. System creates assignment for first provider.
4. Provider receives job offer.
5. Provider has 60 seconds to respond.
6. If provider accepts:

   * Assignment status becomes `ACCEPTED`
   * Booking status becomes `ACCEPTED`
   * Booking gets `assignedProviderId`
7. If provider rejects:

   * Assignment status becomes `REJECTED`
   * System offers to next provider
8. If provider does not respond:

   * Assignment status becomes `EXPIRED`
   * System offers to next provider
9. If no provider remains:

   * Booking status becomes `ADMIN_INTERVENTION_REQUIRED`

## 5.5 Assignment Timeout

Default timeout:

```txt
60 seconds
```

Implementation for MVP:

```txt
Vercel Cron runs every 1 minute
→ checks expired assignments
→ marks them EXPIRED
→ offers booking to next provider
```

## 6. MVP Statuses

## 6.1 Booking Statuses

```txt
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
```

## 6.2 Assignment Statuses

```txt
PENDING
ACCEPTED
REJECTED
EXPIRED
CANCELLED
```

## 6.3 Provider Statuses

```txt
PENDING_APPROVAL
APPROVED
SUSPENDED
```

## 6.4 Provider Availability

```txt
AVAILABLE
BUSY
OFFLINE
```

## 7. MVP Notifications

For MVP, use database-based notifications.

Notification types:

```txt
NEW_JOB_OFFER
JOB_ACCEPTED
JOB_REJECTED
JOB_EXPIRED
BOOKING_STATUS_UPDATED
ADMIN_INTERVENTION_REQUIRED
```

Notification rules:

* Provider receives notification when job is offered.
* Customer receives notification when booking status changes.
* Admin receives notification when booking needs manual intervention.

Realtime can be added using Supabase Realtime after basic notification records work.

## 8. MVP Database Tables

Required tables:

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

Optional later:

```txt
reviews
payments
commissions
complaints
admin_notes
provider_earnings
invoices
```

## 9. MVP Pages

## 9.1 Public Pages

```txt
/
/services
/login
/register
```

## 9.2 Customer Pages

```txt
/customer/dashboard
/customer/book-service
/customer/bookings
/customer/bookings/[id]
/customer/profile
```

## 9.3 Provider Pages

```txt
/provider/dashboard
/provider/jobs
/provider/jobs/[id]
/provider/profile
/provider/availability
```

## 9.4 Admin Pages

```txt
/admin/dashboard
/admin/bookings
/admin/bookings/[id]
/admin/providers
/admin/providers/[id]
/admin/categories
/admin/areas
```

## 10. MVP API / Server Actions

## 10.1 Auth/User

```txt
getCurrentUser()
requireRole()
updateUserProfile()
```

## 10.2 Customer

```txt
createBooking()
getCustomerBookings()
getCustomerBookingDetails()
cancelBooking()
```

## 10.3 Provider

```txt
getProviderJobOffers()
acceptJobOffer()
rejectJobOffer()
updateProviderAvailability()
updateJobStatus()
```

## 10.4 Admin

```txt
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
```

## 10.5 Dispatch

```txt
findEligibleProviders()
createBookingAssignment()
offerBookingToNextProvider()
expireOldAssignments()
handleNoProviderFound()
```

## 11. MVP Tech Stack

Use:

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

## 12. MVP Architecture

Recommended first version:

```txt
src/
├── app/
│   ├── (public)/
│   ├── customer/
│   ├── provider/
│   ├── admin/
│   └── api/
│
├── features/
│   ├── auth/
│   ├── bookings/
│   ├── dispatch/
│   ├── providers/
│   ├── customers/
│   ├── categories/
│   ├── areas/
│   └── notifications/
│
├── components/
├── lib/
├── server/
├── db/
└── types/
```

## 13. MVP Acceptance Criteria

The MVP is complete when:

* Customer can register/login.
* Provider can register/login.
* Admin can login.
* Role-based redirects work.
* Customer can create a booking.
* Booking status becomes `SEARCHING_PROVIDER`.
* System finds eligible providers.
* System offers booking to one provider.
* Provider can accept/reject.
* If accepted, booking is assigned.
* If rejected, booking moves to next provider.
* If provider does not respond within time, assignment expires.
* Expired assignment triggers next provider offer.
* Admin can view all bookings.
* Admin can manually assign/reassign provider.
* Provider can update job status.
* Customer can view booking status.
* Booking status history is recorded.
* Project is deployed.
* README and case study are written.

## 14. Build Phases

## Phase 1: Project Foundation

Deliverables:

* Next.js project setup
* Tailwind/shadcn setup
* Supabase project setup
* Prisma setup
* Basic layout
* Auth pages
* Role-based routing

## Phase 2: Database and Seed Data

Deliverables:

* Prisma schema
* Database migrations
* Seed admin user
* Seed categories
* Seed service areas
* Seed test providers

## Phase 3: Customer Booking Flow

Deliverables:

* Customer dashboard
* Book service form
* Booking creation
* Customer booking list
* Booking details page

## Phase 4: Provider Flow

Deliverables:

* Provider onboarding
* Provider availability toggle
* Provider job offer page
* Accept/reject actions
* Job status update

## Phase 5: Admin Panel

Deliverables:

* Admin dashboard
* Booking table
* Provider table
* Category management
* Area management
* Manual assignment

## Phase 6: Dispatch Engine

Deliverables:

* Eligible provider matching
* Booking assignment creation
* Timed acceptance
* Expired assignment handling
* Auto-reassignment
* Admin intervention fallback

## Phase 7: Polish and Deployment

Deliverables:

* Status badges
* Booking timeline
* Basic notifications
* Error handling
* Empty states
* Loading states
* Deployment to Vercel
* README
* Case study

## 15. Not Included in MVP

Do not build these yet:

```txt
Online payment
Provider wallet
Commission withdrawal
Live GPS tracking
Mobile app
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

## 16. MVP Demo Scenario

Use this demo flow in your portfolio:

1. Admin creates service categories and areas.
2. Provider registers and selects AC Repair + Mirpur.
3. Admin approves provider.
4. Customer books AC Repair in Mirpur.
5. System offers job to Provider A.
6. Provider A does not accept within 60 seconds.
7. System auto-offers job to Provider B.
8. Provider B accepts.
9. Customer sees assigned provider.
10. Provider updates status to `ON_THE_WAY`, `WORK_STARTED`, and `COMPLETED`.
11. Admin sees full dispatch history.

## 17. Portfolio Positioning

Use this description:

> FixFlow is a full-stack appliance repair marketplace MVP with customer booking, provider task acceptance, admin operations, and automated dispatch reassignment. The system uses role-based access, PostgreSQL relational modeling, timed provider offers, booking status tracking, and admin manual override.

## 18. MVP Success Definition

This MVP succeeds if it proves that FixFlow can manage the real operational flow of an appliance repair service business:

```txt
Booking → Matching → Timed Provider Offer → Accept/Expire → Auto-Reassign → Admin Control → Completion
```
