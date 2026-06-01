# FixFlow — API Contracts

## 1. Purpose

This document defines the backend actions and API contracts for the FixFlow MVP.

FixFlow uses:

```txt
Next.js App Router
TypeScript
Server Actions / Route Handlers
Prisma
Supabase PostgreSQL
Supabase Auth
```

The goal of this document is to keep frontend, backend, and database logic consistent.

Codex should use this document before creating forms, dashboards, server actions, or API routes.

---

# 2. API Design Principles

Use these principles:

```txt
Validate all input with Zod.
Check authentication server-side.
Check user role server-side.
Check resource ownership server-side.
Keep business logic out of UI components.
Use Prisma transactions for critical workflow changes.
Return typed success/error responses.
Do not expose private customer details before provider accepts.
Do not allow expired assignment acceptance.
Do not allow multiple providers to accept the same booking.
```

Preferred response shape:

```ts
type ActionResult<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
};
```

For errors, return clear messages that can be shown in UI.

---

# 3. Auth / User Contracts

## 3.1 getCurrentUser()

Purpose:

Get the authenticated app user with role.

Input:

```ts
void
```

Output:

```ts
ActionResult<{
  id: string;
  supabaseUserId: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
}>
```

Rules:

```txt
Must read Supabase session.
Must find matching users record.
Return error if user not authenticated.
```

---

## 3.2 requireRole()

Purpose:

Protect server actions and pages by role.

Input:

```ts
{
  allowedRoles: Array<"CUSTOMER" | "PROVIDER" | "ADMIN">;
}
```

Output:

```ts
ActionResult<{
  userId: string;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
}>
```

Rules:

```txt
If user is not logged in, reject.
If role is not allowed, reject.
Use this before protected operations.
```

---

## 3.3 updateUserProfile()

Purpose:

Update basic user profile data.

Allowed roles:

```txt
CUSTOMER
PROVIDER
ADMIN
```

Input:

```ts
{
  name?: string;
  phone?: string;
}
```

Output:

```ts
ActionResult<{
  id: string;
  name: string | null;
  phone: string | null;
}>
```

Validation:

```txt
name optional string
phone optional string
```

Rules:

```txt
User can only update own profile.
```

---

# 4. Customer Contracts

## 4.1 createBooking()

Purpose:

Create a new customer booking and start dispatch.

Allowed role:

```txt
CUSTOMER
```

Input:

```ts
{
  categoryId: string;
  areaId: string;
  applianceType?: string;
  problemDescription: string;
  address: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
}
```

Output:

```ts
ActionResult<{
  bookingId: string;
  bookingCode: string;
  status: "SEARCHING_PROVIDER" | "OFFERED_TO_PROVIDER" | "ADMIN_INTERVENTION_REQUIRED";
}>
```

Validation:

```txt
categoryId required
areaId required
problemDescription required, min 10 characters
address required, min 5 characters
preferredDate optional valid date string
preferredTimeSlot optional string
```

Business rules:

```txt
Customer must exist.
Category must be active.
Area must be active.
Booking status starts as SEARCHING_PROVIDER.
Booking status history must be created.
Dispatch must be started after booking creation.
```

Implementation notes:

```txt
Use transaction for booking creation and status history.
After booking exists, call offerBookingToNextProvider(bookingId).
```

---

## 4.2 getCustomerBookings()

Purpose:

Get bookings for current customer.

Allowed role:

```txt
CUSTOMER
```

Input:

```ts
{
  status?: string;
  page?: number;
  pageSize?: number;
}
```

Output:

```ts
ActionResult<{
  bookings: Array<{
    id: string;
    bookingCode: string;
    status: string;
    categoryName: string;
    areaName: string;
    preferredDate: string | null;
    preferredTimeSlot: string | null;
    createdAt: string;
  }>;
  total: number;
}>
```

Rules:

```txt
Customer can only see own bookings.
Default pageSize should be 10.
Sort newest first.
```

---

## 4.3 getCustomerBookingDetails()

Purpose:

Get one booking detail for current customer.

Allowed role:

```txt
CUSTOMER
```

Input:

```ts
{
  bookingId: string;
}
```

Output:

```ts
ActionResult<{
  id: string;
  bookingCode: string;
  status: string;
  category: {
    id: string;
    name: string;
  };
  area: {
    id: string;
    name: string;
  };
  applianceType: string | null;
  problemDescription: string;
  address: string;
  preferredDate: string | null;
  preferredTimeSlot: string | null;
  assignedProvider: null | {
    id: string;
    fullName: string;
    phone: string;
    rating: number;
  };
  statusHistory: Array<{
    fromStatus: string | null;
    toStatus: string;
    actorType: string;
    note: string | null;
    createdAt: string;
  }>;
}>
```

Rules:

```txt
Customer can only access own booking.
Provider details should only show after booking is accepted or later.
```

---

## 4.4 cancelBooking()

Purpose:

Allow customer to cancel a booking before provider starts work.

Allowed role:

```txt
CUSTOMER
```

Input:

```ts
{
  bookingId: string;
  cancelReason?: string;
}
```

Output:

```ts
ActionResult<{
  bookingId: string;
  status: "CANCELLED";
}>
```

Allowed statuses:

```txt
PENDING
SEARCHING_PROVIDER
OFFERED_TO_PROVIDER
```

Business rules:

```txt
Customer can only cancel own booking.
Cancel pending assignments.
Create booking status history.
Create notification if provider/admin needs update.
Cannot cancel ACCEPTED, ON_THE_WAY, WORK_STARTED, or COMPLETED booking in MVP.
```

---

# 5. Provider Contracts

## 5.1 updateProviderProfile()

Purpose:

Provider updates service profile.

Allowed role:

```txt
PROVIDER
```

Input:

```ts
{
  fullName: string;
  phone: string;
  categoryIds: string[];
  areaIds: string[];
}
```

Output:

```ts
ActionResult<{
  providerId: string;
  status: "PENDING_APPROVAL" | "APPROVED" | "SUSPENDED";
}>
```

Validation:

```txt
fullName required
phone required
categoryIds required array
areaIds required array
```

Business rules:

```txt
Provider can only update own profile.
Provider categories should replace existing selected categories.
Provider areas should replace existing selected areas.
Suspended provider cannot update availability to AVAILABLE.
```

---

## 5.2 updateProviderAvailability()

Purpose:

Provider sets availability.

Allowed role:

```txt
PROVIDER
```

Input:

```ts
{
  availability: "AVAILABLE" | "OFFLINE";
}
```

Output:

```ts
ActionResult<{
  providerId: string;
  availability: "AVAILABLE" | "BUSY" | "OFFLINE";
}>
```

Rules:

```txt
Provider must be APPROVED to become AVAILABLE.
Suspended provider cannot become AVAILABLE.
Provider with active job cannot become AVAILABLE manually if system marks BUSY.
Provider can always go OFFLINE unless active job rule blocks it.
```

For MVP:

```txt
If provider has active assigned job, keep availability BUSY.
```

---

## 5.3 getProviderJobOffers()

Purpose:

Get pending job offers for current provider.

Allowed role:

```txt
PROVIDER
```

Input:

```ts
void
```

Output:

```ts
ActionResult<{
  offers: Array<{
    assignmentId: string;
    bookingId: string;
    bookingCode: string;
    categoryName: string;
    areaName: string;
    problemDescription: string;
    preferredDate: string | null;
    preferredTimeSlot: string | null;
    offeredAt: string;
    expiresAt: string;
    secondsRemaining: number;
  }>;
}>
```

Rules:

```txt
Provider can only see own pending assignments.
Only return assignments with status PENDING.
Do not show full customer phone before acceptance.
Do not show full private customer details before acceptance.
```

---

## 5.4 acceptJobOffer()

Purpose:

Provider accepts a pending job offer.

Allowed role:

```txt
PROVIDER
```

Input:

```ts
{
  assignmentId: string;
}
```

Output:

```ts
ActionResult<{
  bookingId: string;
  bookingCode: string;
  status: "ACCEPTED";
}>
```

Required checks:

```txt
Assignment exists.
Assignment belongs to current provider.
Assignment status is PENDING.
Assignment expiresAt is greater than now.
Booking status is OFFERED_TO_PROVIDER.
Booking assignedProviderId is null.
Provider status is APPROVED.
Provider availability is AVAILABLE.
```

Side effects:

```txt
assignment.status = ACCEPTED
assignment.respondedAt = now
booking.status = ACCEPTED
booking.assignedProviderId = provider.id
provider.availability = BUSY
provider.responseCount += 1
provider.acceptedCount += 1
create customer notification
create booking status history
```

Important:

```txt
Must run inside transaction.
Must prevent expired acceptance.
Must prevent double assignment.
```

Failure messages:

```txt
This job offer has expired.
This job is no longer available.
You are not available to accept this job.
Your provider account is not approved.
```

---

## 5.5 rejectJobOffer()

Purpose:

Provider rejects a pending job offer.

Allowed role:

```txt
PROVIDER
```

Input:

```ts
{
  assignmentId: string;
  responseNote?: string;
}
```

Output:

```ts
ActionResult<{
  assignmentId: string;
  status: "REJECTED";
}>
```

Required checks:

```txt
Assignment exists.
Assignment belongs to current provider.
Assignment status is PENDING.
```

Side effects:

```txt
assignment.status = REJECTED
assignment.respondedAt = now
assignment.responseNote = responseNote
provider.responseCount += 1
call offerBookingToNextProvider(bookingId)
create booking status note
```

---

## 5.6 getProviderActiveJobs()

Purpose:

Get provider’s active assigned jobs.

Allowed role:

```txt
PROVIDER
```

Input:

```ts
void
```

Output:

```ts
ActionResult<{
  jobs: Array<{
    bookingId: string;
    bookingCode: string;
    status: string;
    categoryName: string;
    customerName: string;
    customerPhone: string;
    address: string;
    areaName: string;
    preferredDate: string | null;
    preferredTimeSlot: string | null;
  }>;
}>
```

Active statuses:

```txt
ACCEPTED
ON_THE_WAY
WORK_STARTED
```

Rules:

```txt
Provider can only see jobs assigned to self.
Customer contact details are visible only after acceptance.
```

---

## 5.7 updateJobStatus()

Purpose:

Provider updates assigned job status.

Allowed role:

```txt
PROVIDER
```

Input:

```ts
{
  bookingId: string;
  nextStatus: "ON_THE_WAY" | "WORK_STARTED" | "COMPLETED";
}
```

Output:

```ts
ActionResult<{
  bookingId: string;
  status: "ON_THE_WAY" | "WORK_STARTED" | "COMPLETED";
}>
```

Allowed transitions:

```txt
ACCEPTED → ON_THE_WAY
ON_THE_WAY → WORK_STARTED
WORK_STARTED → COMPLETED
```

Rules:

```txt
Provider can only update assigned booking.
Cannot update cancelled or completed booking.
Create booking status history.
Create customer notification.
If completed, set provider availability = AVAILABLE and increment completedJobs.
```

---

# 6. Admin Contracts

## 6.1 getAdminDashboardStats()

Purpose:

Get dashboard metrics.

Allowed role:

```txt
ADMIN
```

Input:

```ts
void
```

Output:

```ts
ActionResult<{
  totalBookings: number;
  searchingBookings: number;
  activeJobs: number;
  completedJobs: number;
  cancelledBookings: number;
  totalCustomers: number;
  totalProviders: number;
  pendingProviders: number;
  interventionRequiredBookings: number;
}>
```

---

## 6.2 getAllBookings()

Purpose:

Admin gets paginated booking list.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  status?: string;
  categoryId?: string;
  areaId?: string;
  providerId?: string;
  page?: number;
  pageSize?: number;
}
```

Output:

```ts
ActionResult<{
  bookings: Array<{
    id: string;
    bookingCode: string;
    status: string;
    customerName: string;
    providerName: string | null;
    categoryName: string;
    areaName: string;
    createdAt: string;
  }>;
  total: number;
}>
```

Rules:

```txt
Admin can see all bookings.
Sort newest first.
Default pageSize 20.
```

---

## 6.3 getBookingDetails()

Purpose:

Admin gets full booking details.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  bookingId: string;
}
```

Output:

```ts
ActionResult<{
  id: string;
  bookingCode: string;
  status: string;
  customer: {
    id: string;
    fullName: string;
    phone: string;
  };
  assignedProvider: null | {
    id: string;
    fullName: string;
    phone: string;
    availability: string;
  };
  category: {
    id: string;
    name: string;
  };
  area: {
    id: string;
    name: string;
  };
  problemDescription: string;
  address: string;
  preferredDate: string | null;
  preferredTimeSlot: string | null;
  assignments: Array<{
    id: string;
    providerName: string;
    status: string;
    sequenceNumber: number;
    offeredAt: string;
    expiresAt: string;
    respondedAt: string | null;
  }>;
  statusHistory: Array<{
    fromStatus: string | null;
    toStatus: string;
    actorType: string;
    note: string | null;
    createdAt: string;
  }>;
}>
```

---

## 6.4 approveProvider()

Purpose:

Admin approves provider.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  providerId: string;
}
```

Output:

```ts
ActionResult<{
  providerId: string;
  status: "APPROVED";
}>
```

Rules:

```txt
Provider must exist.
Provider status becomes APPROVED.
Provider availability remains OFFLINE until provider chooses AVAILABLE.
```

---

## 6.5 suspendProvider()

Purpose:

Admin suspends provider.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  providerId: string;
  reason?: string;
}
```

Output:

```ts
ActionResult<{
  providerId: string;
  status: "SUSPENDED";
}>
```

Rules:

```txt
Provider status becomes SUSPENDED.
Provider availability becomes OFFLINE.
Provider cannot receive new jobs.
If provider has active jobs, admin must reassign manually.
```

---

## 6.6 assignProviderManually()

Purpose:

Admin manually assigns a provider to a booking.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  bookingId: string;
  providerId: string;
  note?: string;
}
```

Output:

```ts
ActionResult<{
  bookingId: string;
  providerId: string;
  status: "ACCEPTED";
}>
```

Required checks:

```txt
Booking exists.
Booking is not COMPLETED.
Booking is not CANCELLED.
Provider exists.
Provider status is APPROVED.
Provider availability is AVAILABLE.
```

Side effects:

```txt
Cancel pending assignments for booking.
Create or update accepted assignment.
booking.assignedProviderId = provider.id
booking.status = ACCEPTED
provider.availability = BUSY
create provider notification
create customer notification
create booking status history
```

Important:

```txt
Must run inside transaction.
```

---

## 6.7 reassignProvider()

Purpose:

Admin removes current provider and restarts assignment.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  bookingId: string;
  newProviderId?: string;
  note?: string;
}
```

Output:

```ts
ActionResult<{
  bookingId: string;
  status: "SEARCHING_PROVIDER" | "ACCEPTED";
  assignedProviderId: string | null;
}>
```

Rules:

```txt
Booking must not be COMPLETED.
Booking must not be CANCELLED.
Release old provider if assigned.
Cancel pending assignments.
If newProviderId is provided, assign manually.
If no newProviderId, restart dispatch.
Create status history.
Create notifications.
```

---

## 6.8 createServiceCategory()

Purpose:

Admin creates service category.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  name: string;
  slug: string;
  description?: string;
  basePrice?: number;
  inspectionCharge?: number;
  estimatedDuration?: number;
}
```

Output:

```ts
ActionResult<{
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}>
```

Validation:

```txt
name required
slug required and unique
basePrice optional positive number
inspectionCharge optional positive number
estimatedDuration optional positive number
```

---

## 6.9 updateServiceCategory()

Purpose:

Admin updates service category.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  categoryId: string;
  name?: string;
  slug?: string;
  description?: string;
  basePrice?: number;
  inspectionCharge?: number;
  estimatedDuration?: number;
  isActive?: boolean;
}
```

Output:

```ts
ActionResult<{
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}>
```

---

## 6.10 createServiceArea()

Purpose:

Admin creates service area.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  name: string;
  slug: string;
  city?: string;
  zone?: string;
}
```

Output:

```ts
ActionResult<{
  id: string;
  name: string;
  slug: string;
  city: string;
  isActive: boolean;
}>
```

---

## 6.11 updateServiceArea()

Purpose:

Admin updates service area.

Allowed role:

```txt
ADMIN
```

Input:

```ts
{
  areaId: string;
  name?: string;
  slug?: string;
  city?: string;
  zone?: string;
  isActive?: boolean;
}
```

Output:

```ts
ActionResult<{
  id: string;
  name: string;
  slug: string;
  city: string;
  isActive: boolean;
}>
```

---

# 7. Dispatch Contracts

## 7.1 findEligibleProviders()

Purpose:

Find providers eligible for a booking.

Internal function.

Input:

```ts
{
  bookingId: string;
}
```

Output:

```ts
Array<{
  id: string;
  userId: string;
  fullName: string;
  priority: number;
  rating: number;
  completedJobs: number;
}>
```

Rules:

```txt
Provider status must be APPROVED.
Provider availability must be AVAILABLE.
Provider must match booking category.
Provider must match booking area.
Provider must not already have active booking.
Provider must not already have any assignment for this booking.
Sort by priority DESC, rating DESC, completedJobs DESC, createdAt ASC.
```

---

## 7.2 offerBookingToNextProvider()

Purpose:

Offer booking to next eligible provider.

Internal function.

Input:

```ts
{
  bookingId: string;
}
```

Output:

```ts
{
  success: boolean;
  status: "OFFERED" | "ADMIN_INTERVENTION_REQUIRED" | "SKIPPED";
  assignmentId?: string;
  providerId?: string;
  error?: string;
}
```

Rules:

```txt
Do not create new assignment if booking already has assignedProviderId.
Do not create new assignment if booking already has a PENDING assignment.
Only dispatch bookings in SEARCHING_PROVIDER, OFFERED_TO_PROVIDER, or ADMIN_INTERVENTION_REQUIRED.
If eligible provider exists, create assignment.
If no provider exists, call handleNoProviderFound().
```

Side effects if offered:

```txt
Create booking_assignment.
Set booking.status = OFFERED_TO_PROVIDER.
Create provider notification.
Create booking status history.
```

---

## 7.3 createBookingAssignment()

Purpose:

Create pending job offer for provider.

Internal function.

Input:

```ts
{
  bookingId: string;
  providerId: string;
}
```

Output:

```ts
{
  assignmentId: string;
  expiresAt: Date;
}
```

Rules:

```txt
sequenceNumber = previous max sequenceNumber + 1
status = PENDING
offeredAt = now
expiresAt = now + 60 seconds
```

---

## 7.4 expireOldAssignments()

Purpose:

Expire pending assignments that passed timeout.

Used by cron route.

Input:

```ts
void
```

Output:

```ts
{
  expiredAssignmentsCount: number;
  reassignedBookingsCount: number;
  adminInterventionCount: number;
}
```

Rules:

```txt
Find assignments where status = PENDING and expiresAt < now.
Mark each as EXPIRED.
Call offerBookingToNextProvider(bookingId).
Must be idempotent.
Must not create duplicate pending assignments.
```

---

## 7.5 handleNoProviderFound()

Purpose:

Move booking to admin intervention.

Internal function.

Input:

```ts
{
  bookingId: string;
}
```

Output:

```ts
{
  bookingId: string;
  status: "ADMIN_INTERVENTION_REQUIRED";
}
```

Side effects:

```txt
booking.status = ADMIN_INTERVENTION_REQUIRED
create admin notification
create customer notification
create booking status history
```

---

# 8. Cron Route Contract

## 8.1 GET /api/cron/expire-assignments

Purpose:

Expire old pending assignments and continue dispatch.

Authentication:

```txt
Requires CRON_SECRET.
```

Request:

```txt
GET /api/cron/expire-assignments
Authorization: Bearer CRON_SECRET
```

Response:

```ts
{
  success: boolean;
  expiredAssignmentsCount: number;
  reassignedBookingsCount: number;
  adminInterventionCount: number;
}
```

Rules:

```txt
Reject request if CRON_SECRET is missing or invalid.
Call expireOldAssignments().
Return summary.
```

---

# 9. Notification Contracts

## 9.1 getNotifications()

Purpose:

Get current user notifications.

Allowed roles:

```txt
CUSTOMER
PROVIDER
ADMIN
```

Input:

```ts
{
  unreadOnly?: boolean;
  page?: number;
  pageSize?: number;
}
```

Output:

```ts
ActionResult<{
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    isRead: boolean;
    bookingId: string | null;
    createdAt: string;
  }>;
  unreadCount: number;
}>
```

---

## 9.2 markNotificationAsRead()

Purpose:

Mark notification as read.

Allowed roles:

```txt
CUSTOMER
PROVIDER
ADMIN
```

Input:

```ts
{
  notificationId: string;
}
```

Output:

```ts
ActionResult<{
  notificationId: string;
  isRead: true;
}>
```

Rules:

```txt
User can only mark own notification as read.
```

---

# 10. Validation Schemas

Create Zod schemas for:

```txt
createBookingSchema
cancelBookingSchema
updateProviderProfileSchema
updateProviderAvailabilitySchema
acceptJobOfferSchema
rejectJobOfferSchema
updateJobStatusSchema
approveProviderSchema
suspendProviderSchema
assignProviderManuallySchema
reassignProviderSchema
createServiceCategorySchema
updateServiceCategorySchema
createServiceAreaSchema
updateServiceAreaSchema
```

---

# 11. Error Message Standards

Use simple user-facing errors.

Examples:

```txt
You must be logged in to continue.
You do not have permission to perform this action.
This booking was not found.
This provider was not found.
This job offer has expired.
This job is no longer available.
Provider is not available.
Provider account is not approved.
Booking cannot be cancelled at this stage.
No eligible provider found.
Something went wrong. Please try again.
```

Do not expose raw database errors to the UI.

---

# 12. MVP API Completion Checklist

API layer is complete when:

```txt
Auth/user helper actions work
Customer can create booking
Customer can view own bookings
Customer can cancel allowed bookings
Provider can update profile
Provider can set availability
Provider can see own job offers
Provider can accept valid job offer
Provider cannot accept expired job offer
Provider can reject job offer
Provider can update assigned job status
Admin can view all bookings
Admin can approve/suspend provider
Admin can manually assign provider
Dispatch can find eligible providers
Dispatch can offer booking to next provider
Cron can expire old assignments
Notifications can be created and read
All protected actions check server-side role
All forms use Zod validation
Critical updates use transactions
```
