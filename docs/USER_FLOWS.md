# FixFlow — User Flows

## 1. Purpose

This document defines the main user flows for the FixFlow MVP.

FixFlow has three role-based interfaces:

* Customer UI
* Provider UI
* Admin UI

The main product workflow is:

```txt id="or9a4a"
Customer books a service
→ system finds eligible provider
→ provider accepts/rejects within time limit
→ system auto-reassigns if provider does not respond
→ admin monitors and controls the workflow
```

This document should guide page design, backend logic, and Codex implementation.

---

# 2. User Roles

## 2.1 Customer

Customer uses FixFlow to book appliance repair services.

Customer can:

```txt id="34u13e"
Register/login
Create booking
View booking status
View assigned provider after acceptance
Cancel pending/searching booking
View booking history
```

## 2.2 Provider

Provider uses FixFlow to receive and complete service jobs.

Provider can:

```txt id="exhmmg"
Register/login
Complete provider profile
Select service categories
Select service areas
Set availability
Receive job offer
Accept/reject job
Update job status
View job history
```

## 2.3 Admin

Admin controls the platform operation.

Admin can:

```txt id="ng4ys0"
Approve/suspend providers
Manage service categories
Manage service areas
View all bookings
View dispatch history
Manually assign/reassign provider
Cancel booking
Monitor platform activity
```

---

# 3. Authentication Flow

## 3.1 Register Flow

### Customer Registration

```txt id="ynt7l5"
1. User opens /register.
2. User selects role CUSTOMER.
3. User enters name, email, phone, and password.
4. System creates Supabase Auth user.
5. System creates users record with role CUSTOMER.
6. System creates customer profile.
7. User is redirected to /customer/dashboard.
```

### Provider Registration

```txt id="ha4xaf"
1. User opens /register.
2. User selects role PROVIDER.
3. User enters name, email, phone, and password.
4. System creates Supabase Auth user.
5. System creates users record with role PROVIDER.
6. System creates provider profile.
7. Provider status is set to PENDING_APPROVAL.
8. Provider availability is set to OFFLINE.
9. User is redirected to /provider/profile.
10. Provider completes categories and areas.
11. Admin must approve provider before dispatch can send jobs.
```

### Admin Creation

For MVP, admin should be created by seed data or manually in database.

```txt id="klrn5b"
admin@fixflow.test
role = ADMIN
```

Do not allow public admin registration.

---

## 3.2 Login Flow

```txt id="qoy890"
1. User opens /login.
2. User enters email and password.
3. System authenticates with Supabase Auth.
4. System fetches users.role.
5. System redirects by role:
   CUSTOMER → /customer/dashboard
   PROVIDER → /provider/dashboard
   ADMIN → /admin/dashboard
```

## 3.3 Unauthorized Flow

```txt id="7bpi0e"
1. User tries to access a route outside their role.
2. Server checks role.
3. If role does not match, redirect to /unauthorized or correct dashboard.
```

Examples:

```txt id="8oe1fb"
Customer cannot access /admin/dashboard.
Provider cannot access /customer/bookings.
Admin can access admin routes only.
```

---

# 4. Customer Flows

## 4.1 Customer Dashboard Flow

Route:

```txt id="92ezgk"
/customer/dashboard
```

Customer sees:

```txt id="1lqurd"
Total bookings
Pending bookings
Active booking
Completed bookings
Recent bookings
Book service CTA
```

Main actions:

```txt id="irjyuq"
Book new service
View booking details
Cancel pending/searching booking
```

---

## 4.2 Customer Book Service Flow

Route:

```txt id="701rsx"
/customer/book-service
```

Steps:

```txt id="v5ri89"
1. Customer selects service category.
2. Customer selects appliance type.
3. Customer writes problem description.
4. Customer selects service area.
5. Customer writes full address.
6. Customer selects preferred date.
7. Customer selects preferred time slot.
8. Customer submits booking.
9. System validates input.
10. System creates booking.
11. Booking status becomes SEARCHING_PROVIDER.
12. System starts dispatch.
13. Customer is redirected to booking details page.
```

Required form fields:

```txt id="8sgtzu"
serviceCategoryId
applianceType
problemDescription
areaId
address
preferredDate
preferredTimeSlot
```

Optional future field:

```txt id="sit7w7"
problemPhoto
```

Success result:

```txt id="ff1zjq"
Booking created successfully.
Dispatch started.
Customer sees booking status.
```

Failure cases:

```txt id="kspu81"
Category inactive
Area inactive
Missing required field
Customer not authenticated
Dispatch fails
No provider found
```

If no provider is found:

```txt id="bgwa9t"
booking.status = ADMIN_INTERVENTION_REQUIRED
admin notification is created
customer sees: "We are finding a provider manually."
```

---

## 4.3 Customer Booking Details Flow

Route:

```txt id="x7d9ro"
/customer/bookings/[id]
```

Customer sees:

```txt id="p5um9e"
Booking code
Service category
Appliance type
Problem description
Address
Area
Preferred schedule
Current status
Assigned provider after acceptance
Booking timeline
Cancel button if allowed
```

Before provider accepts, hide provider information.

After provider accepts, show:

```txt id="hb7pb3"
Provider name
Provider rating
Provider phone later
Current job status
```

For MVP, phone can be shown after acceptance.

---

## 4.4 Customer Cancel Booking Flow

Allowed statuses:

```txt id="h0e4du"
PENDING
SEARCHING_PROVIDER
OFFERED_TO_PROVIDER
```

Steps:

```txt id="pfz82d"
1. Customer opens booking details.
2. Customer clicks Cancel Booking.
3. System checks customer owns booking.
4. System checks booking status is cancellable.
5. System updates booking.status = CANCELLED.
6. System cancels pending assignments.
7. System records booking_status_history.
8. System notifies admin/provider if needed.
```

Not allowed statuses:

```txt id="t3vwti"
ACCEPTED
ON_THE_WAY
WORK_STARTED
COMPLETED
```

If customer wants to cancel after provider accepts, admin intervention is required later.

---

# 5. Provider Flows

## 5.1 Provider Onboarding Flow

Route:

```txt id="ldvgm9"
/provider/profile
```

Steps:

```txt id="xzxiyw"
1. Provider registers.
2. Provider profile is created as PENDING_APPROVAL.
3. Provider adds service categories.
4. Provider adds service areas.
5. Provider confirms phone/name.
6. Provider submits profile.
7. Admin reviews provider.
8. Admin approves provider.
9. Provider becomes eligible for dispatch.
```

Default values:

```txt id="dwwsux"
status = PENDING_APPROVAL
availability = OFFLINE
```

Provider cannot receive jobs until:

```txt id="epavsl"
status = APPROVED
availability = AVAILABLE
```

---

## 5.2 Provider Availability Flow

Route:

```txt id="2m48fu"
/provider/availability
```

Provider can choose:

```txt id="34wn8z"
AVAILABLE
OFFLINE
```

System can automatically set provider to:

```txt id="1xrdo6"
BUSY
```

Rules:

```txt id="3dmn7d"
Only APPROVED provider can become AVAILABLE.
Provider with active accepted job should be BUSY.
Suspended provider cannot become AVAILABLE.
```

---

## 5.3 Provider Incoming Job Offer Flow

Routes:

```txt id="qz60hw"
/provider/dashboard
/provider/jobs
```

When system offers a booking:

```txt id="j050g3"
1. booking_assignment is created with status PENDING.
2. expiresAt is set to now + 60 seconds.
3. notification is created for provider.
4. Provider sees incoming job offer card.
```

Provider sees:

```txt id="v1xcqu"
Booking code
Service category
Customer area
Problem description
Preferred schedule
Countdown timer
Accept button
Reject button
```

Provider does not see before acceptance:

```txt id="i5pjej"
Full customer phone
Full private customer details
```

---

## 5.4 Provider Accept Job Flow

Steps:

```txt id="ymnxed"
1. Provider clicks Accept.
2. System validates provider owns assignment.
3. System checks assignment.status = PENDING.
4. System checks assignment.expiresAt > now.
5. System checks booking.status = OFFERED_TO_PROVIDER.
6. System checks provider.status = APPROVED.
7. System checks provider.availability = AVAILABLE.
8. System updates assignment.status = ACCEPTED.
9. System updates assignment.respondedAt = now.
10. System updates booking.status = ACCEPTED.
11. System updates booking.assignedProviderId = provider.id.
12. System updates provider.availability = BUSY.
13. System creates booking_status_history.
14. System creates customer notification.
15. System redirects provider to job details.
```

Failure cases:

```txt id="lw2rpy"
Assignment expired
Assignment already accepted/rejected
Provider not approved
Provider not available
Booking already assigned
```

If assignment expired, provider should see:

```txt id="vi3n00"
This job offer has expired.
```

---

## 5.5 Provider Reject Job Flow

Steps:

```txt id="696mum"
1. Provider clicks Reject.
2. System validates provider owns assignment.
3. System checks assignment.status = PENDING.
4. System updates assignment.status = REJECTED.
5. System updates assignment.respondedAt = now.
6. System increments provider.responseCount.
7. System calls offerBookingToNextProvider().
8. System creates dispatch history/status note.
```

Result:

```txt id="9qb7jc"
Booking is offered to next eligible provider.
If no provider exists, booking becomes ADMIN_INTERVENTION_REQUIRED.
```

---

## 5.6 Provider Active Job Flow

Route:

```txt id="lvjcdm"
/provider/jobs/[id]
```

Provider sees after accepting:

```txt id="acog45"
Customer name
Customer phone
Full address
Problem description
Preferred schedule
Current booking status
Status update actions
```

Provider can update:

```txt id="tx8ad6"
ACCEPTED → ON_THE_WAY
ON_THE_WAY → WORK_STARTED
WORK_STARTED → COMPLETED
```

When completed:

```txt id="cp1wxh"
booking.status = COMPLETED
booking.completedAt = now
provider.availability = AVAILABLE
provider.completedJobs += 1
customer notification is created
status history is recorded
```

---

# 6. Admin Flows

## 6.1 Admin Dashboard Flow

Route:

```txt id="l4xlyr"
/admin/dashboard
```

Admin sees:

```txt id="vam92u"
Total bookings
Pending/searching bookings
Active jobs
Completed jobs
Cancelled bookings
Total customers
Total providers
Providers pending approval
Bookings needing admin intervention
```

Admin actions:

```txt id="qauecn"
View bookings
View providers
Approve providers
Open intervention-required booking
```

---

## 6.2 Admin Provider Approval Flow

Route:

```txt id="bjpi8x"
/admin/providers
/admin/providers/[id]
```

Steps:

```txt id="mres6f"
1. Admin opens provider list.
2. Admin filters PENDING_APPROVAL providers.
3. Admin opens provider profile.
4. Admin reviews categories and areas.
5. Admin clicks Approve.
6. System updates provider.status = APPROVED.
7. Provider can now set availability and receive jobs.
```

Admin can also suspend provider:

```txt id="xae0qa"
provider.status = SUSPENDED
provider.availability = OFFLINE
```

Suspended provider cannot receive jobs.

---

## 6.3 Admin Booking Management Flow

Routes:

```txt id="ryzkz3"
/admin/bookings
/admin/bookings/[id]
```

Admin sees:

```txt id="vkbxs4"
All booking details
Customer details
Assigned provider
Current status
Dispatch history
Status timeline
Manual assignment actions
Cancel action
```

Admin can filter by:

```txt id="am5l0v"
Status
Category
Area
Provider
Date
```

---

## 6.4 Admin Manual Assignment Flow

Steps:

```txt id="ozlvr1"
1. Admin opens booking details.
2. Admin clicks Assign Provider.
3. System shows eligible providers.
4. Admin selects provider.
5. System validates provider is approved.
6. System validates provider is not suspended.
7. System assigns provider.
8. booking.assignedProviderId = provider.id.
9. booking.status = ACCEPTED.
10. provider.availability = BUSY.
11. Previous pending assignments are cancelled.
12. Status history is recorded.
13. Customer/provider notifications are created.
```

Manual assignment can override normal dispatch if needed.

---

## 6.5 Admin Reassignment Flow

Allowed when:

```txt id="5x7sf6"
Provider cancels
Provider is unavailable
Admin decides to reassign
Booking is not completed
```

Steps:

```txt id="zvwdv2"
1. Admin opens active booking.
2. Admin clicks Reassign.
3. System releases current provider.
4. provider.availability = AVAILABLE.
5. booking.assignedProviderId = null.
6. booking.status = SEARCHING_PROVIDER.
7. System starts dispatch again or admin selects provider manually.
8. Status history is recorded.
```

---

## 6.6 Admin Category Management Flow

Route:

```txt id="7au6vy"
/admin/categories
```

Admin can:

```txt id="zf0v01"
Create category
Edit category
Activate/deactivate category
Set base price
Set inspection charge
Set estimated duration
```

Category fields:

```txt id="0a0qey"
name
slug
description
basePrice
inspectionCharge
estimatedDuration
isActive
```

Inactive categories should not appear in customer booking form.

---

## 6.7 Admin Service Area Management Flow

Route:

```txt id="w1leoc"
/admin/areas
```

Admin can:

```txt id="vfeyqs"
Create area
Edit area
Activate/deactivate area
Set city
Set zone
```

Inactive areas should not appear in customer booking form or provider profile selection.

---

# 7. Dispatch Flow

## 7.1 Dispatch Start Flow

Triggered when customer creates booking.

```txt id="3puq42"
1. Booking is created.
2. booking.status = SEARCHING_PROVIDER.
3. booking_status_history record is created.
4. findEligibleProviders() runs.
5. If eligible provider exists, offer to first provider.
6. If no provider exists, set booking.status = ADMIN_INTERVENTION_REQUIRED.
```

---

## 7.2 Offer To Provider Flow

```txt id="x6xqdm"
1. Select next eligible provider.
2. Create booking_assignment.
3. assignment.status = PENDING.
4. assignment.sequenceNumber = next sequence.
5. assignment.offeredAt = now.
6. assignment.expiresAt = now + 60 seconds.
7. booking.status = OFFERED_TO_PROVIDER.
8. Create provider notification.
9. Create booking_status_history.
```

---

## 7.3 Expired Assignment Flow

Handled by Vercel Cron.

```txt id="m8r6mz"
1. Cron calls expireOldAssignments().
2. System finds PENDING assignments where expiresAt < now.
3. Each assignment becomes EXPIRED.
4. Provider notification/status note is created if needed.
5. System calls offerBookingToNextProvider().
6. If next provider exists, new assignment is created.
7. If no provider exists, booking.status = ADMIN_INTERVENTION_REQUIRED.
```

---

## 7.4 No Provider Found Flow

```txt id="w3ilyd"
1. System cannot find eligible provider.
2. booking.status = ADMIN_INTERVENTION_REQUIRED.
3. Customer sees manual assignment message.
4. Admin receives notification.
5. Admin manually assigns provider later.
```

Customer-facing message:

```txt id="0w6ztg"
We are finding a suitable provider for your booking. Our admin team will update it shortly.
```

---

# 8. Notification Flows

## 8.1 Provider New Job Notification

Triggered when assignment is created.

```txt id="cvpl11"
type = NEW_JOB_OFFER
userId = provider.userId
bookingId = booking.id
title = New job offer
message = You have a new service request waiting for response.
```

## 8.2 Customer Booking Status Notification

Triggered when booking status changes.

```txt id="wc44ui"
type = BOOKING_STATUS_UPDATED
userId = customer.userId
bookingId = booking.id
title = Booking status updated
message = Your booking status has changed.
```

## 8.3 Admin Intervention Notification

Triggered when no provider is available.

```txt id="00ceul"
type = ADMIN_INTERVENTION_REQUIRED
userId = admin.userId
bookingId = booking.id
title = Booking needs manual assignment
message = No eligible provider accepted this booking.
```

---

# 9. Error and Edge Case Flows

## 9.1 Provider Tries To Accept Expired Offer

```txt id="25b3r4"
1. Provider clicks Accept.
2. System checks expiresAt.
3. If expired, reject action.
4. Show: This job offer has expired.
```

## 9.2 Provider Goes Offline During Offer

For MVP:

```txt id="842rrh"
If provider goes OFFLINE before accepting, assignment remains pending until expiry.
Then system offers to next provider.
```

Future improvement:

```txt id="umrfhh"
Expire assignment immediately when provider goes OFFLINE.
```

## 9.3 Customer Cancels During Dispatch

```txt id="azp9ag"
1. Customer cancels booking.
2. booking.status = CANCELLED.
3. Pending assignment becomes CANCELLED.
4. Provider can no longer accept.
5. Status history is recorded.
```

## 9.4 Double Acceptance Race Condition

Prevent by using transaction.

```txt id="q9b5x0"
Only one assignment can become ACCEPTED.
Booking must not already have assignedProviderId.
Expired assignment cannot be accepted.
```

## 9.5 Provider Already Busy

```txt id="0iukuf"
Provider with availability = BUSY should not appear in eligible provider list.
```

---

# 10. MVP Demo Flow

Use this as the final project demo:

```txt id="8r95kj"
1. Admin logs in.
2. Admin creates AC Repair category.
3. Admin creates Mirpur service area.
4. Provider A registers and selects AC Repair + Mirpur.
5. Provider B registers and selects AC Repair + Mirpur.
6. Admin approves both providers.
7. Provider A and Provider B set availability to AVAILABLE.
8. Customer books AC Repair in Mirpur.
9. System offers job to Provider A.
10. Provider A does not respond.
11. Assignment expires after 60 seconds.
12. System offers job to Provider B.
13. Provider B accepts.
14. Customer sees assigned provider.
15. Provider updates status to ON_THE_WAY.
16. Provider updates status to WORK_STARTED.
17. Provider updates status to COMPLETED.
18. Admin sees full dispatch history.
```

---

# 11. Flow Completion Checklist

The user flows are correctly implemented when:

```txt id="ib28xd"
Customer cannot access provider/admin pages
Provider cannot access customer/admin pages
Admin can manage platform data
Customer can create booking
Dispatch starts automatically
Provider receives matching offer
Provider can accept/reject
Expired offer moves to next provider
Admin can manually assign
Customer sees status changes
Provider sees active job
Booking status history is recorded
Notifications are created
```
