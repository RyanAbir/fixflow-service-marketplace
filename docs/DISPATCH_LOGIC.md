# FixFlow — Dispatch Logic

## 1. Purpose

This document defines the dispatch engine for the FixFlow MVP.

The dispatch engine is the core feature of FixFlow.

Its job is to:

```txt
Match customer bookings with eligible service providers
→ offer the booking to one provider at a time
→ wait for provider response within a time limit
→ auto-reassign if provider rejects or does not respond
→ escalate to admin if no provider is available
```

This document should guide backend implementation, database transactions, cron jobs, and edge-case handling.

---

# 2. Core Dispatch Principle

FixFlow should not broadcast the same job to every provider at once in MVP.

Instead, use **sequential dispatch**:

```txt
Booking → Provider A
If accepted → assign job
If rejected/expired → Provider B
If rejected/expired → Provider C
If no provider accepts → admin intervention
```

Why sequential dispatch?

* Prevents multiple providers accepting the same job.
* Creates clear dispatch history.
* Makes admin operation easier.
* Reduces provider confusion.
* Better for MVP reliability.

---

# 3. Dispatch Trigger

Dispatch starts when a customer creates a booking.

When booking is created:

```txt
booking.status = SEARCHING_PROVIDER
assignedProviderId = null
```

Then call:

```ts
offerBookingToNextProvider(bookingId)
```

Required side effects:

```txt
Create booking_status_history record
Start provider matching
Create first booking_assignment if provider exists
Create notification for selected provider
```

---

# 4. Main Dispatch Functions

Required dispatch functions:

```ts
findEligibleProviders(bookingId)
offerBookingToNextProvider(bookingId)
createBookingAssignment(bookingId, providerId)
expireOldAssignments()
handleNoProviderFound(bookingId)
```

Optional helper functions:

```ts
getNextAssignmentSequence(bookingId)
createBookingStatusHistory()
createNotification()
assertBookingCanBeDispatched()
```

---

# 5. Eligible Provider Rules

A provider is eligible for a booking only if all conditions are true:

```txt
Provider status is APPROVED
Provider availability is AVAILABLE
Provider supports the booking category
Provider covers the booking area
Provider is not suspended
Provider does not already have an active assigned booking
Provider has not already rejected this booking
Provider has not already expired for this booking
Provider has not already been offered this booking
```

## 5.1 Provider Status Rule

Allowed:

```txt
APPROVED
```

Not allowed:

```txt
PENDING_APPROVAL
SUSPENDED
```

## 5.2 Provider Availability Rule

Allowed:

```txt
AVAILABLE
```

Not allowed:

```txt
BUSY
OFFLINE
```

## 5.3 Category Match Rule

Provider must have a `provider_categories` record matching:

```txt
booking.categoryId
```

Example:

```txt
Booking category: AC Repair
Provider categories: AC Repair, AC Jet Wash
Result: eligible
```

## 5.4 Area Match Rule

Provider must have a `provider_areas` record matching:

```txt
booking.areaId
```

Example:

```txt
Booking area: Mirpur
Provider areas: Mirpur, Shewrapara
Result: eligible
```

## 5.5 Active Job Rule

Provider should not have another active booking.

Active booking statuses:

```txt
ACCEPTED
ON_THE_WAY
WORK_STARTED
```

If provider has one of these bookings as `assignedProviderId`, provider is not eligible.

## 5.6 Previous Attempt Rule

Provider should not receive the same booking twice.

Exclude providers who already have a `booking_assignments` record for the booking.

Excluded statuses:

```txt
PENDING
ACCEPTED
REJECTED
EXPIRED
CANCELLED
```

For MVP, any previous assignment for the same booking means the provider should be excluded from automatic dispatch.

---

# 6. Provider Sorting Rule

Eligible providers should be sorted using MVP priority logic.

Sort order:

```txt
priority DESC
rating DESC
completedJobs DESC
createdAt ASC
```

Meaning:

1. Higher priority provider first
2. Higher-rated provider first
3. More experienced provider first
4. Older provider account first as final tie-breaker

Future scoring formula:

```txt
providerScore =
priority * 40
+ rating * 20
+ completionRate * 20
+ responseRate * 10
+ distanceScore * 10
```

Do not build the future formula in MVP unless requested.

---

# 7. Assignment Creation

When an eligible provider is selected, create a `booking_assignments` record.

Required fields:

```txt
bookingId
providerId
status = PENDING
sequenceNumber
offeredAt = now
expiresAt = now + 60 seconds
```

Then update booking:

```txt
booking.status = OFFERED_TO_PROVIDER
```

Create provider notification:

```txt
type = NEW_JOB_OFFER
title = New job offer
message = You have a new service request waiting for response.
```

Create booking status history:

```txt
fromStatus = SEARCHING_PROVIDER or previous status
toStatus = OFFERED_TO_PROVIDER
actorType = SYSTEM
note = Offered to provider {providerId}
```

---

# 8. Assignment Timeout

Default provider response window:

```txt
60 seconds
```

A provider can accept only before:

```txt
assignment.expiresAt > now
```

If current time is greater than `expiresAt` and assignment status is `PENDING`, the assignment should expire.

Expired assignment update:

```txt
assignment.status = EXPIRED
assignment.respondedAt = null
```

Then call:

```ts
offerBookingToNextProvider(bookingId)
```

---

# 9. Cron Job Logic

For MVP, use Vercel Cron.

Cron route:

```txt
/api/cron/expire-assignments
```

Frequency:

```txt
Every 1 minute
```

Cron should:

```txt
1. Verify CRON_SECRET.
2. Find booking_assignments where:
   status = PENDING
   expiresAt < now
3. For each expired assignment:
   mark assignment as EXPIRED
   create status history note
   call offerBookingToNextProvider(bookingId)
4. Return summary:
   expiredAssignmentsCount
   reassignedBookingsCount
   adminInterventionCount
```

Important:

```txt
Cron must be idempotent.
Running cron multiple times should not create duplicate active assignments.
```

---

# 10. Accept Job Logic

Provider can accept an assignment only if:

```txt
assignment.status = PENDING
assignment.expiresAt > now
booking.status = OFFERED_TO_PROVIDER
booking.assignedProviderId = null
provider.status = APPROVED
provider.availability = AVAILABLE
```

When provider accepts:

```txt
assignment.status = ACCEPTED
assignment.respondedAt = now

booking.status = ACCEPTED
booking.assignedProviderId = provider.id

provider.availability = BUSY
provider.responseCount += 1
provider.acceptedCount += 1
```

Create customer notification:

```txt
type = BOOKING_STATUS_UPDATED
title = Provider assigned
message = A provider has accepted your booking.
```

Create status history:

```txt
fromStatus = OFFERED_TO_PROVIDER
toStatus = ACCEPTED
actorType = PROVIDER
changedByUserId = provider.userId
note = Provider accepted booking
```

## 10.1 Accept Must Be Transactional

Accept operation must be inside a database transaction.

The transaction must prevent:

```txt
Expired offer acceptance
Double acceptance
Booking assigned to multiple providers
Busy provider accepting another job
```

---

# 11. Reject Job Logic

Provider can reject an assignment only if:

```txt
assignment.status = PENDING
assignment.providerId = current provider id
```

When provider rejects:

```txt
assignment.status = REJECTED
assignment.respondedAt = now
provider.responseCount += 1
```

Then call:

```ts
offerBookingToNextProvider(bookingId)
```

Create status history note:

```txt
actorType = PROVIDER
note = Provider rejected booking offer
```

If no next provider exists:

```txt
booking.status = ADMIN_INTERVENTION_REQUIRED
```

---

# 12. No Provider Found Logic

No provider found when:

```txt
findEligibleProviders(bookingId) returns empty list
```

Then:

```txt
booking.status = ADMIN_INTERVENTION_REQUIRED
```

Create admin notification:

```txt
type = ADMIN_INTERVENTION_REQUIRED
title = Booking needs manual assignment
message = No eligible provider accepted this booking.
```

Create customer notification:

```txt
type = BOOKING_STATUS_UPDATED
title = Booking update
message = We are finding a provider manually for your request.
```

Create status history:

```txt
toStatus = ADMIN_INTERVENTION_REQUIRED
actorType = SYSTEM
note = No eligible provider found
```

Customer-facing message:

```txt
We are finding a suitable provider for your booking. Our admin team will update it shortly.
```

---

# 13. Admin Manual Assignment Logic

Admin can manually assign a provider if:

```txt
booking.status is not COMPLETED
booking.status is not CANCELLED
provider.status = APPROVED
provider.availability = AVAILABLE
```

When admin assigns provider:

```txt
Cancel all PENDING assignments for booking
Create or update assignment as ACCEPTED
booking.assignedProviderId = provider.id
booking.status = ACCEPTED
provider.availability = BUSY
```

Create notifications:

```txt
Provider: You have been assigned a job by admin.
Customer: A provider has been assigned to your booking.
```

Create status history:

```txt
actorType = ADMIN
changedByUserId = admin.userId
note = Admin manually assigned provider
```

Manual assignment should override failed dispatch.

---

# 14. Admin Reassignment Logic

Admin can reassign booking if:

```txt
booking.status is ACCEPTED, ON_THE_WAY, or WORK_STARTED
booking.status is not COMPLETED
booking.status is not CANCELLED
```

Steps:

```txt
1. Release current assigned provider.
2. provider.availability = AVAILABLE.
3. booking.assignedProviderId = null.
4. Cancel pending assignments.
5. booking.status = SEARCHING_PROVIDER.
6. Start dispatch again or manually assign selected provider.
7. Record status history.
```

Important:

If provider caused cancellation, future version should track provider cancellation count.

---

# 15. Customer Cancellation During Dispatch

Customer can cancel only when booking status is:

```txt
PENDING
SEARCHING_PROVIDER
OFFERED_TO_PROVIDER
```

When customer cancels:

```txt
booking.status = CANCELLED
cancel pending assignments
create status history
create provider notification if an offer was pending
```

Provider cannot accept cancelled booking.

---

# 16. Job Status Update Logic

After provider accepts, provider can update booking status in this order:

```txt
ACCEPTED → ON_THE_WAY → WORK_STARTED → COMPLETED
```

Rules:

```txt
Only assigned provider can update job status.
Admin can override status if needed.
Customer cannot update provider job status.
```

When completed:

```txt
booking.status = COMPLETED
booking.completedAt = now
provider.availability = AVAILABLE
provider.completedJobs += 1
```

Create customer notification:

```txt
Your service has been marked completed.
```

Create status history.

---

# 17. Booking Status Transition Rules

Allowed automatic transitions:

```txt
PENDING → SEARCHING_PROVIDER
SEARCHING_PROVIDER → OFFERED_TO_PROVIDER
OFFERED_TO_PROVIDER → ACCEPTED
OFFERED_TO_PROVIDER → ADMIN_INTERVENTION_REQUIRED
SEARCHING_PROVIDER → ADMIN_INTERVENTION_REQUIRED
ACCEPTED → ON_THE_WAY
ON_THE_WAY → WORK_STARTED
WORK_STARTED → COMPLETED
```

Allowed cancellation transitions:

```txt
PENDING → CANCELLED
SEARCHING_PROVIDER → CANCELLED
OFFERED_TO_PROVIDER → CANCELLED
```

Admin override transitions:

```txt
ADMIN_INTERVENTION_REQUIRED → ACCEPTED
ACCEPTED → SEARCHING_PROVIDER
ON_THE_WAY → SEARCHING_PROVIDER
WORK_STARTED → SEARCHING_PROVIDER
```

Do not allow:

```txt
COMPLETED → any status
CANCELLED → any status
```

Unless explicitly building admin correction tools later.

---

# 18. Database Transaction Requirements

Use transactions for these operations:

```txt
createBooking + createStatusHistory + startDispatch
createAssignment + updateBooking + createNotification + createHistory
acceptAssignment + updateBooking + updateProvider + createNotification + createHistory
rejectAssignment + offerNextProvider
expireAssignment + offerNextProvider
manualAssignProvider + cancelOldAssignments + updateBooking + updateProvider
completeBooking + updateProvider + createHistory
```

Why transactions matter:

```txt
Dispatch logic can create double assignment bugs if updates are not atomic.
```

---

# 19. Race Condition Protection

Protect against these cases:

## 19.1 Provider Accepts After Expiry

Check:

```txt
assignment.expiresAt > now
```

If false:

```txt
Reject accept request.
Show: This job offer has expired.
```

## 19.2 Two Providers Accept Same Booking

Check:

```txt
booking.assignedProviderId = null
booking.status = OFFERED_TO_PROVIDER
```

Inside transaction.

## 19.3 Cron Expires While Provider Accepts

Whichever transaction updates assignment first wins.

Accept should require:

```txt
assignment.status = PENDING
assignment.expiresAt > now
```

Cron should require:

```txt
assignment.status = PENDING
assignment.expiresAt < now
```

## 19.4 Admin Assigns While Offer Pending

Admin assignment should:

```txt
Cancel all pending assignments
Assign selected provider
```

Provider with cancelled assignment cannot accept.

---

# 20. Function Behavior Details

## 20.1 findEligibleProviders(bookingId)

Input:

```ts
bookingId: string
```

Output:

```ts
Provider[]
```

Should:

```txt
1. Load booking with categoryId and areaId.
2. Query providers who:
   - status APPROVED
   - availability AVAILABLE
   - have matching provider_category
   - have matching provider_area
   - do not already have active assigned booking
   - do not already have assignment for this booking
3. Sort by priority, rating, completedJobs, createdAt.
4. Return list.
```

## 20.2 offerBookingToNextProvider(bookingId)

Input:

```ts
bookingId: string
```

Output:

```ts
{
  success: boolean
  assignedProviderId?: string
  status: "OFFERED" | "ADMIN_INTERVENTION_REQUIRED" | "SKIPPED"
}
```

Should:

```txt
1. Verify booking exists.
2. Verify booking is dispatchable.
3. Check if booking already has accepted provider.
4. Check if booking already has pending assignment.
5. Find eligible providers.
6. If no provider, call handleNoProviderFound().
7. If provider exists, create booking_assignment.
8. Update booking.status = OFFERED_TO_PROVIDER.
9. Create notification.
10. Create status history.
```

Dispatchable statuses:

```txt
SEARCHING_PROVIDER
OFFERED_TO_PROVIDER
ADMIN_INTERVENTION_REQUIRED
```

But if there is already a pending assignment, do not create another one.

## 20.3 createBookingAssignment(bookingId, providerId)

Should:

```txt
1. Get next sequenceNumber.
2. Set offeredAt = now.
3. Set expiresAt = now + 60 seconds.
4. Create assignment status PENDING.
5. Create provider notification.
```

## 20.4 expireOldAssignments()

Should:

```txt
1. Find pending assignments where expiresAt < now.
2. For each assignment:
   - mark EXPIRED
   - create history note
   - call offerBookingToNextProvider(bookingId)
3. Return summary.
```

## 20.5 handleNoProviderFound(bookingId)

Should:

```txt
1. Set booking.status = ADMIN_INTERVENTION_REQUIRED.
2. Create admin notification.
3. Create customer notification.
4. Create booking status history.
```

---

# 21. Notification Creation Rules

Create notification when:

```txt
Provider receives job offer
Provider accepts job
Booking status changes
Booking needs admin intervention
Admin manually assigns provider
Booking is completed
```

MVP notifications are database records only.

Realtime can subscribe to notification records later.

---

# 22. Dispatch Testing Scenarios

Test these scenarios manually or with automated tests later.

## Scenario 1: First Provider Accepts

```txt
Customer books AC Repair in Mirpur
Provider A is eligible
System offers to Provider A
Provider A accepts
Booking becomes ACCEPTED
Provider A becomes BUSY
```

## Scenario 2: First Provider Rejects, Second Accepts

```txt
Provider A rejects
System offers to Provider B
Provider B accepts
Booking assigned to Provider B
```

## Scenario 3: First Provider Expires, Second Accepts

```txt
Provider A does not respond
Cron expires assignment
System offers to Provider B
Provider B accepts
```

## Scenario 4: No Provider Available

```txt
Customer books service
No provider matches category/area
Booking becomes ADMIN_INTERVENTION_REQUIRED
Admin receives notification
```

## Scenario 5: Customer Cancels During Pending Offer

```txt
Customer cancels booking
Pending assignment becomes CANCELLED
Provider cannot accept
```

## Scenario 6: Provider Tries To Accept Expired Offer

```txt
Assignment expires
Provider clicks accept
System rejects action
Booking remains with next dispatch state
```

## Scenario 7: Admin Manually Assigns

```txt
Booking needs intervention
Admin assigns Provider C
Booking becomes ACCEPTED
Provider C becomes BUSY
```

---

# 23. MVP Dispatch Completion Checklist

Dispatch is complete when:

```txt
Booking creation starts dispatch
Eligible provider query works
Provider category matching works
Provider area matching works
Provider receives assignment
Assignment expires after 60 seconds
Expired assignment moves to next provider
Provider can accept valid offer
Provider cannot accept expired offer
Provider can reject offer
Rejected offer moves to next provider
No-provider case triggers admin intervention
Admin can manually assign provider
Booking status history is recorded
Notifications are created
Cron route works
Dispatch actions are transaction-safe
```

---

# 24. What Not To Do In MVP

Do not:

```txt
Broadcast one booking to all providers
Use random assignment only
Skip booking_assignments table
Skip assignment expiration
Skip admin intervention status
Allow multiple pending assignments for one booking
Allow expired assignment acceptance
Allow unapproved provider assignment
Allow busy provider assignment
Add Redis/BullMQ before MVP works
Add mobile push notification before database notifications work
```
