# FixFlow — Product Requirements Document

## 1. Product Name

**FixFlow**

## 2. Product Description

FixFlow is a role-based appliance repair service marketplace platform where customers can book appliance repair services, service providers can receive and accept assigned jobs, and admins can manage bookings, providers, customers, categories, pricing, and dispatch operations.

The platform is designed around a smart provider dispatch flow. When a customer creates a booking, the system finds eligible service providers based on category, service area, availability, and provider priority. The selected provider receives a time-limited job offer. If the provider does not accept within the allowed time, the job is automatically offered to the next eligible provider.

## 3. Product Goal

The goal of FixFlow is to build a scalable full-stack service marketplace MVP that demonstrates:

* Customer service booking flow
* Provider job acceptance flow
* Admin operations dashboard
* Category and location-based provider matching
* Timed job acceptance
* Auto-reassignment if provider does not respond
* Booking status tracking
* Role-based access control

## 4. Target Users

### 4.1 Customer

Customers are people who need appliance repair or maintenance services at home, office, or business locations.

Customer goals:

* Book service easily
* Choose appliance/service category
* Add problem details
* Track booking status
* Get assigned technician/provider
* Review completed service

### 4.2 Service Provider

Service providers are technicians or repair teams who receive and complete jobs.

Provider goals:

* Receive relevant job requests
* Accept/reject jobs
* Manage current jobs
* Update job progress
* View earnings and job history
* Maintain rating and availability

### 4.3 Admin

Admins manage the entire platform operation.

Admin goals:

* Manage customers
* Approve and manage providers
* Manage bookings
* Control service categories and pricing
* Monitor dispatch flow
* Manually assign/reassign providers
* Resolve complaints
* Track platform performance

## 5. Core Problem

Appliance repair businesses usually face several operational problems:

* Customers do not know which technician is available.
* Service providers may ignore or delay job responses.
* Admins manually coordinate bookings through phone calls.
* There is no clear tracking of booking status.
* Job assignment is inefficient and unstructured.
* Provider performance is hard to measure.
* Customers often lack trust in pricing and service quality.

FixFlow solves this by turning the repair workflow into a structured digital dispatch system.

## 6. Core Value Proposition

FixFlow helps appliance repair businesses manage service bookings, technicians, and dispatch operations from one scalable platform.

Main value:

> Customer books a service → system finds eligible provider → provider accepts within time → admin monitors the full workflow.

## 7. MVP Scope

The MVP will focus on the core service marketplace workflow.

### Included in MVP

Customer:

* Customer registration/login
* Customer dashboard
* Book a service
* Select service category
* Add appliance/problem details
* Add address/area
* View booking status
* Cancel booking before provider acceptance

Provider:

* Provider registration/login
* Provider profile setup
* Select service categories
* Select service areas
* Set availability
* View incoming job offer
* Accept/reject job
* View assigned jobs
* Update job status

Admin:

* Admin login
* Admin dashboard
* Manage bookings
* Manage customers
* Manage providers
* Approve/suspend providers
* Manage service categories
* Manage service areas
* View dispatch history
* Manually assign/reassign provider

Backend:

* Role-based auth
* Booking creation
* Booking status management
* Provider matching
* Timed provider acceptance
* Auto-reassignment
* Notification records
* Status history tracking

### Excluded from MVP

These features are intentionally excluded from the first version:

* Online payment
* Live GPS tracking
* Native mobile app
* Advanced chat
* Coupon system
* Subscription system
* AI diagnosis
* WhatsApp/SMS automation
* Complex analytics
* Multi-city expansion
* Provider wallet withdrawal

## 8. User Roles

### CUSTOMER

Permissions:

* Create booking
* View own bookings
* Cancel own pending booking
* Update own profile
* Submit review after completion

### PROVIDER

Permissions:

* View assigned/offered jobs
* Accept/reject job offer
* Update own availability
* Update assigned job status
* View own job history
* Update own service categories and areas

### ADMIN

Permissions:

* View all bookings
* Manage all users
* Approve/suspend providers
* Manage categories
* Manage pricing
* Assign/reassign bookings
* Cancel bookings
* View dispatch logs

### SUPER_ADMIN later

Future role for managing admins and system-level settings.

## 9. Main User Flows

## 9.1 Customer Booking Flow

1. Customer signs up or logs in.
2. Customer opens “Book Service”.
3. Customer selects service category.
4. Customer selects appliance type.
5. Customer adds problem description.
6. Customer adds address and area.
7. Customer selects preferred date/time.
8. Customer submits booking.
9. Booking status becomes `SEARCHING_PROVIDER`.
10. System starts provider dispatch.
11. Customer sees live booking status.
12. Provider accepts job.
13. Customer sees assigned provider details.
14. Job progresses through status updates.
15. Customer reviews service after completion.

## 9.2 Provider Job Acceptance Flow

1. Provider logs in.
2. Provider sets availability as `AVAILABLE`.
3. System offers a matching booking.
4. Provider sees job details.
5. Provider must accept/reject within a time limit.
6. If accepted, booking is assigned to provider.
7. Provider updates job status:

   * Accepted
   * On the way
   * Work started
   * Completed
8. Provider sees job in job history.

## 9.3 Auto-Reassignment Flow

1. Customer creates booking.
2. System finds eligible providers.
3. System offers booking to Provider A.
4. Provider A has 60 seconds to respond.
5. If Provider A accepts, booking is assigned.
6. If Provider A rejects or does not respond, assignment expires.
7. System offers booking to Provider B.
8. Flow repeats until a provider accepts.
9. If no provider accepts, booking status becomes `ADMIN_INTERVENTION_REQUIRED`.

## 9.4 Admin Manual Assignment Flow

1. Admin opens booking details.
2. Admin views dispatch history.
3. Admin sees eligible providers.
4. Admin manually assigns provider.
5. Provider receives assigned job.
6. Booking status updates.
7. Customer sees updated booking status.

## 10. Booking Statuses

Primary booking statuses:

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

Optional future statuses:

```txt
DIAGNOSIS_ADDED
BILL_CREATED
CUSTOMER_APPROVED
PAYMENT_PENDING
PAID
REVIEWED
```

## 11. Provider Assignment Statuses

```txt
PENDING
ACCEPTED
REJECTED
EXPIRED
CANCELLED
```

## 12. Functional Requirements

## 12.1 Authentication

The system must support:

* Customer registration
* Provider registration
* Admin login
* Role-based redirect after login
* Protected routes for each role
* Server-side role validation

Role redirect rules:

```txt
CUSTOMER → /customer/dashboard
PROVIDER → /provider/dashboard
ADMIN → /admin/dashboard
```

## 12.2 Customer Features

### Customer Dashboard

Customer should see:

* Total bookings
* Pending bookings
* Active booking
* Completed bookings
* Recent booking history

### Book Service

Customer should be able to submit:

* Service category
* Appliance type
* Problem description
* Address
* Area
* Preferred date
* Preferred time
* Optional photo

### Booking Details

Customer should see:

* Booking ID
* Service category
* Status
* Assigned provider if accepted
* Timeline/history
* Estimated price
* Final price if available

## 12.3 Provider Features

### Provider Profile

Provider should manage:

* Name
* Phone
* Service categories
* Service areas
* Availability status
* Profile approval status

### Provider Dashboard

Provider should see:

* Incoming job offer
* Active job
* Completed jobs
* Rejected/expired jobs
* Rating
* Earnings summary later

### Job Offer

Provider should see:

* Service category
* Customer area
* Problem description
* Preferred time
* Countdown timer
* Accept button
* Reject button

Provider should not see full customer contact details before accepting.

## 12.4 Admin Features

### Admin Dashboard

Admin should see:

* Total bookings
* Pending bookings
* Active jobs
* Completed jobs
* Cancelled bookings
* Total customers
* Total providers
* Available providers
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
* Update status

### Provider Management

Admin can:

* View provider list
* Approve provider
* Suspend provider
* View provider categories
* View provider areas
* View provider rating
* View provider job history
* Set provider priority

### Category Management

Admin can:

* Create category
* Edit category
* Activate/deactivate category
* Set base price
* Set inspection charge
* Set estimated duration

Example categories:

```txt
AC Repair
AC Jet Wash
Refrigerator Repair
Washing Machine Repair
Oven Repair
Geyser Repair
Electrical Service
```

## 13. Dispatch Requirements

The system should match providers based on:

* Provider is approved
* Provider is available
* Provider supports selected category
* Provider covers selected area
* Provider is not currently assigned to another active job
* Provider is not suspended
* Provider has not already rejected/expired the same booking

Provider sorting should consider:

* Provider priority
* Rating
* Completion rate
* Response rate
* Distance/area match
* Total active jobs

MVP sorting can use simple priority:

```txt
approved + available + category match + area match
ORDER BY priority DESC, rating DESC, completedJobs DESC
```

## 14. Timed Acceptance Requirement

Each provider assignment should have:

* `offeredAt`
* `expiresAt`
* `respondedAt`
* `status`

Default response window:

```txt
60 seconds
```

If the provider does not accept before `expiresAt`, the assignment becomes `EXPIRED`.

Then system should offer the booking to the next eligible provider.

## 15. Notification Requirements

MVP notification system:

* Store notifications in database
* Show unread notifications in dashboard
* Provider sees new job offer notification
* Admin sees intervention-required notification
* Customer sees booking status update

Future notification system:

* Supabase Realtime
* Push notification
* SMS
* WhatsApp
* Email

## 16. Data Models

Core entities:

```txt
User
Customer
Provider
ServiceCategory
ServiceArea
ProviderCategory
ProviderArea
Booking
BookingAssignment
BookingStatusHistory
Notification
Review
AdminNote
```

## 17. Suggested Database Tables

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
reviews
admin_notes
```

## 18. Non-Functional Requirements

### Security

* All protected routes must check authentication.
* Admin actions must check admin role on the server.
* Provider can only access assigned/offered jobs.
* Customer can only access own bookings.
* Input must be validated with Zod.
* Sensitive actions must use server-side validation.

### Performance

* Booking list should support pagination.
* Admin tables should support filtering.
* Dispatch query should be optimized.
* Database indexes should be added for status, category, area, provider, and booking ID.

### Scalability

The system should be designed so future versions can support:

* Multiple cities
* Multiple provider teams
* Mobile app
* Payment gateway
* Push notification
* Worker queue
* AI diagnosis
* Subscription/commission system

### Reliability

* Booking status changes must be recorded.
* Dispatch attempts must be recorded.
* Admin should be able to recover failed bookings manually.
* Expired assignments should not be accepted.

## 19. Tech Stack

Recommended stack:

```txt
Next.js App Router
TypeScript
Supabase PostgreSQL
Supabase Auth
Supabase Realtime
Supabase Storage
Prisma
Tailwind CSS
shadcn/ui
TanStack Table
React Hook Form
Zod
Vercel
Vercel Cron
```

## 20. Pages and Routes

### Public Routes

```txt
/
/services
/services/[slug]
/about
/contact
/login
/register
```

### Customer Routes

```txt
/customer/dashboard
/customer/book-service
/customer/bookings
/customer/bookings/[id]
/customer/profile
```

### Provider Routes

```txt
/provider/dashboard
/provider/jobs
/provider/jobs/[id]
/provider/profile
/provider/availability
/provider/history
```

### Admin Routes

```txt
/admin/dashboard
/admin/bookings
/admin/bookings/[id]
/admin/providers
/admin/providers/[id]
/admin/customers
/admin/customers/[id]
/admin/categories
/admin/areas
/admin/settings
```

## 21. API / Server Actions

Suggested backend actions:

### Auth/User

```txt
getCurrentUser()
getCurrentUserRole()
updateProfile()
```

### Customer

```txt
createBooking()
getCustomerBookings()
getCustomerBookingById()
cancelCustomerBooking()
```

### Provider

```txt
getProviderJobOffers()
acceptJobOffer()
rejectJobOffer()
updateProviderAvailability()
updateJobStatus()
```

### Admin

```txt
getAdminDashboardStats()
getAllBookings()
getBookingDetails()
assignProviderManually()
reassignProvider()
approveProvider()
suspendProvider()
createCategory()
updateCategory()
```

### Dispatch

```txt
findEligibleProviders()
createBookingAssignment()
expireOldAssignments()
offerToNextProvider()
markBookingAsNoProviderFound()
```

## 22. Success Metrics

MVP success will be measured by:

* Customer can create booking successfully.
* System can find eligible providers.
* Provider can accept/reject job.
* Expired provider offer auto-reassigns to next provider.
* Admin can manually assign provider.
* Booking status updates correctly.
* Role-based access works correctly.
* Dispatch history is visible.
* Full demo can be shown in portfolio.

## 23. Future Features

Future roadmap:

* Online payment
* SSLCommerz integration
* Provider wallet
* Commission tracking
* Invoice generation
* Customer-provider chat
* Live map tracking
* Mobile app
* Firebase Cloud Messaging
* WhatsApp/SMS notification
* AI-powered issue diagnosis
* AI price estimation
* Customer subscription/AMC plans
* Corporate service contracts
* Multi-branch admin
* Service warranty tracking
* Spare parts inventory
* Technician attendance tracking

## 24. MVP Build Phases

### Phase 1: Foundation

* Create Next.js project
* Set up TypeScript
* Set up Tailwind/shadcn
* Set up Supabase
* Set up Prisma
* Create auth
* Create role-based routing

### Phase 2: Core Data

* Create database schema
* Add service categories
* Add service areas
* Create provider profile
* Create customer profile
* Seed test data

### Phase 3: Customer Booking

* Build booking form
* Save booking to database
* Show customer booking list
* Show booking details

### Phase 4: Provider Dashboard

* Show provider job offers
* Accept/reject booking
* Update job status
* Show provider history

### Phase 5: Admin Dashboard

* Booking management
* Provider management
* Category management
* Manual assignment

### Phase 6: Dispatch Engine

* Match provider by category and area
* Create assignment
* Add acceptance timer
* Expire old assignments
* Auto-reassign to next provider

### Phase 7: Polish and Portfolio

* Add dashboard statistics
* Add status badges
* Add booking timeline
* Add screenshots
* Write README
* Write case study
* Deploy to Vercel

## 25. Portfolio Case Study Positioning

Project headline:

**FixFlow — Smart Appliance Repair Service Marketplace**

Portfolio description:

FixFlow is a full-stack role-based service marketplace platform for appliance repair businesses. It includes customer booking, provider job acceptance, admin operations, and automated provider dispatch with timed acceptance and reassignment logic.

Technical highlights:

* Role-based access control
* Customer/provider/admin dashboards
* PostgreSQL relational database design
* Automated dispatch workflow
* Timed provider acceptance
* Booking status lifecycle
* Admin manual override
* Scalable feature-based architecture

## 26. Final MVP Definition

The MVP is complete when:

1. A customer can create a service booking.
2. The system can find eligible providers by category and area.
3. A provider can accept or reject the booking.
4. If provider does not respond, the system offers it to another provider.
5. Admin can view and control the booking.
6. Booking status history is tracked.
7. All three roles have separate protected dashboards.
8. The project is deployed and documented.
