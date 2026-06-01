# FixFlow — Database Schema

## 1. Purpose

This document defines the database structure for the FixFlow MVP.

FixFlow is a role-based appliance repair service marketplace with:

* Customer booking flow
* Provider job acceptance flow
* Admin operation control
* Category and area-based dispatch
* Timed provider assignment
* Auto-reassignment
* Booking status history
* Database notifications

This schema is designed for:

```txt
Next.js App Router
TypeScript
Supabase PostgreSQL
Prisma
```

## 2. Core Database Design Principles

Use relational database modeling.

Important rules:

* One user can have one customer profile or one provider profile.
* Admin users do not need a separate admin profile in MVP.
* A booking belongs to one customer.
* A booking may have one assigned provider after acceptance.
* A provider can support multiple service categories.
* A provider can cover multiple service areas.
* A booking can have multiple assignment attempts.
* Every important booking status change should be recorded.
* Notifications should be stored in the database first.
* Realtime notification can be added later using Supabase Realtime.

## 3. Required Tables

MVP tables:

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

Future tables:

```txt
reviews
payments
commissions
complaints
admin_notes
provider_earnings
invoices
```

Do not build future tables until MVP dispatch flow works.

---

# 4. Enums

## 4.1 UserRole

```txt
CUSTOMER
PROVIDER
ADMIN
```

Future:

```txt
SUPER_ADMIN
```

## 4.2 BookingStatus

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

Future:

```txt
DIAGNOSIS_ADDED
BILL_CREATED
CUSTOMER_APPROVED
PAYMENT_PENDING
PAID
REVIEWED
```

## 4.3 AssignmentStatus

```txt
PENDING
ACCEPTED
REJECTED
EXPIRED
CANCELLED
```

## 4.4 ProviderStatus

```txt
PENDING_APPROVAL
APPROVED
SUSPENDED
```

## 4.5 ProviderAvailability

```txt
AVAILABLE
BUSY
OFFLINE
```

## 4.6 NotificationType

```txt
NEW_JOB_OFFER
JOB_ACCEPTED
JOB_REJECTED
JOB_EXPIRED
BOOKING_STATUS_UPDATED
ADMIN_INTERVENTION_REQUIRED
```

## 4.7 ActorType

Used for booking status history.

```txt
CUSTOMER
PROVIDER
ADMIN
SYSTEM
```

---

# 5. Table Definitions

## 5.1 users

Stores authenticated platform users.

This table should map with Supabase Auth users.

### Fields

```txt
id                  String      Primary Key
supabaseUserId      String      Unique
email               String      Unique
phone               String?     
name                String?
role                UserRole
createdAt           DateTime
updatedAt           DateTime
```

### Notes

* `supabaseUserId` connects app user data with Supabase Auth.
* `role` controls dashboard access.
* Admin users are stored here with `role = ADMIN`.

### Relationships

```txt
User has one Customer
User has one Provider
User has many Notifications
User can create BookingStatusHistory entries
```

---

## 5.2 customers

Stores customer-specific profile data.

### Fields

```txt
id                  String      Primary Key
userId              String      Unique Foreign Key → users.id
fullName            String
phone               String
defaultAddress      String?
defaultAreaId        String?     Foreign Key → service_areas.id
createdAt           DateTime
updatedAt           DateTime
```

### Relationships

```txt
Customer belongs to User
Customer has many Bookings
Customer may belong to default ServiceArea
```

---

## 5.3 providers

Stores service provider / technician profile.

### Fields

```txt
id                  String                  Primary Key
userId              String                  Unique Foreign Key → users.id
fullName            String
phone               String
status              ProviderStatus
availability        ProviderAvailability
rating              Float                   Default 0
completedJobs       Int                     Default 0
cancelledJobs       Int                     Default 0
responseCount       Int                     Default 0
acceptedCount       Int                     Default 0
priority            Int                     Default 0
isVerified          Boolean                 Default false
createdAt           DateTime
updatedAt           DateTime
```

### Notes

* Provider must be `APPROVED` before receiving jobs.
* Provider must be `AVAILABLE` before dispatch.
* `priority` allows admin to promote trusted providers.
* `rating`, `completedJobs`, and response fields support future ranking.

### Relationships

```txt
Provider belongs to User
Provider has many ProviderCategories
Provider has many ProviderAreas
Provider has many BookingAssignments
Provider has many assigned Bookings
```

---

## 5.4 service_categories

Stores repair service categories.

### Fields

```txt
id                  String      Primary Key
name                String
slug                String      Unique
description         String?
basePrice           Int?
inspectionCharge    Int?
estimatedDuration   Int?
isActive            Boolean     Default true
createdAt           DateTime
updatedAt           DateTime
```

### Example Records

```txt
AC Repair
AC Jet Wash
Refrigerator Repair
Washing Machine Repair
Oven Repair
Geyser Repair
Electrical Service
```

### Notes

* Prices are stored in smallest practical BDT unit as integer.
* For MVP, simple integer BDT amount is acceptable.

### Relationships

```txt
ServiceCategory has many ProviderCategories
ServiceCategory has many Bookings
```

---

## 5.5 service_areas

Stores serviceable locations.

### Fields

```txt
id                  String      Primary Key
name                String
slug                String      Unique
city                String      Default "Dhaka"
zone                String?
isActive            Boolean     Default true
createdAt           DateTime
updatedAt           DateTime
```

### Example Records

```txt
Mirpur
Uttara
Dhanmondi
Mohammadpur
Banani
Gulshan
Badda
Rampura
```

### Relationships

```txt
ServiceArea has many ProviderAreas
ServiceArea has many Bookings
Customer may have default ServiceArea
```

---

## 5.6 provider_categories

Join table between providers and service categories.

### Fields

```txt
id                  String      Primary Key
providerId          String      Foreign Key → providers.id
categoryId          String      Foreign Key → service_categories.id
createdAt           DateTime
```

### Constraints

```txt
Unique(providerId, categoryId)
```

### Purpose

A provider may support multiple categories.

Example:

```txt
Provider A → AC Repair
Provider A → AC Jet Wash
Provider B → Refrigerator Repair
```

---

## 5.7 provider_areas

Join table between providers and service areas.

### Fields

```txt
id                  String      Primary Key
providerId          String      Foreign Key → providers.id
areaId              String      Foreign Key → service_areas.id
createdAt           DateTime
```

### Constraints

```txt
Unique(providerId, areaId)
```

### Purpose

A provider may cover multiple areas.

Example:

```txt
Provider A → Mirpur
Provider A → Shewrapara
Provider B → Uttara
```

---

## 5.8 bookings

Stores customer service bookings.

### Fields

```txt
id                  String          Primary Key
bookingCode         String          Unique
customerId          String          Foreign Key → customers.id
categoryId          String          Foreign Key → service_categories.id
areaId              String          Foreign Key → service_areas.id
assignedProviderId  String?         Foreign Key → providers.id

applianceType       String?
problemDescription  String
address             String
preferredDate       DateTime?
preferredTimeSlot   String?

status              BookingStatus   Default PENDING
estimatedPrice      Int?
finalPrice          Int?

cancelReason        String?
completedAt         DateTime?
createdAt           DateTime
updatedAt           DateTime
```

### Notes

* `bookingCode` is user-facing, such as `FF-1001`.
* `assignedProviderId` remains null until provider accepts or admin assigns.
* `status` controls the booking lifecycle.
* `finalPrice` is added later by provider/admin.

### Relationships

```txt
Booking belongs to Customer
Booking belongs to ServiceCategory
Booking belongs to ServiceArea
Booking may belong to assigned Provider
Booking has many BookingAssignments
Booking has many BookingStatusHistory records
Booking has many Notifications
```

---

## 5.9 booking_assignments

Tracks each job offer sent to a provider.

This is the most important table for dispatch logic.

### Fields

```txt
id                  String              Primary Key
bookingId           String              Foreign Key → bookings.id
providerId          String              Foreign Key → providers.id
status              AssignmentStatus    Default PENDING

sequenceNumber      Int
offeredAt           DateTime
expiresAt           DateTime
respondedAt         DateTime?
responseNote        String?

createdAt           DateTime
updatedAt           DateTime
```

### Constraints

```txt
Unique(bookingId, providerId)
Unique(bookingId, sequenceNumber)
```

### Purpose

This table answers:

```txt
Which provider was offered this booking?
When was the offer sent?
Did the provider accept?
Did the provider reject?
Did the offer expire?
Which provider was next?
```

### Example Dispatch History

```txt
Booking FF-1001
Provider A → EXPIRED
Provider B → REJECTED
Provider C → ACCEPTED
```

---

## 5.10 booking_status_history

Tracks booking lifecycle changes.

### Fields

```txt
id                  String          Primary Key
bookingId           String          Foreign Key → bookings.id
fromStatus          BookingStatus?
toStatus            BookingStatus
changedByUserId     String?         Foreign Key → users.id
actorType           ActorType
note                String?
createdAt           DateTime
```

### Purpose

This gives admin visibility and audit history.

Example:

```txt
SEARCHING_PROVIDER → OFFERED_TO_PROVIDER
OFFERED_TO_PROVIDER → ACCEPTED
ACCEPTED → ON_THE_WAY
ON_THE_WAY → WORK_STARTED
WORK_STARTED → COMPLETED
```

### Rules

Create a history record whenever:

* Booking is created
* Booking status changes
* Provider accepts
* Provider rejects and booking moves forward
* Assignment expires
* Admin manually assigns
* Booking is cancelled
* Job is completed

---

## 5.11 notifications

Stores database notifications.

### Fields

```txt
id                  String              Primary Key
userId              String              Foreign Key → users.id
bookingId           String?             Foreign Key → bookings.id
type                NotificationType
title               String
message             String
isRead              Boolean             Default false
createdAt           DateTime
readAt              DateTime?
```

### Purpose

MVP uses database notifications first.

Examples:

```txt
New job offer available
Booking accepted by provider
Booking needs admin intervention
Booking status updated
```

### Future

This table can later trigger:

* Supabase Realtime
* Firebase push notification
* SMS
* WhatsApp
* Email

---

# 6. Recommended Prisma Schema Draft

Use this as the starting point for `prisma/schema.prisma`.

```prisma
enum UserRole {
  CUSTOMER
  PROVIDER
  ADMIN
}

enum BookingStatus {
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
}

enum AssignmentStatus {
  PENDING
  ACCEPTED
  REJECTED
  EXPIRED
  CANCELLED
}

enum ProviderStatus {
  PENDING_APPROVAL
  APPROVED
  SUSPENDED
}

enum ProviderAvailability {
  AVAILABLE
  BUSY
  OFFLINE
}

enum NotificationType {
  NEW_JOB_OFFER
  JOB_ACCEPTED
  JOB_REJECTED
  JOB_EXPIRED
  BOOKING_STATUS_UPDATED
  ADMIN_INTERVENTION_REQUIRED
}

enum ActorType {
  CUSTOMER
  PROVIDER
  ADMIN
  SYSTEM
}

model User {
  id             String   @id @default(cuid())
  supabaseUserId String   @unique
  email          String   @unique
  phone          String?
  name           String?
  role           UserRole

  customer       Customer?
  provider       Provider?
  notifications  Notification[]
  statusChanges  BookingStatusHistory[]

  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("users")
}

model Customer {
  id             String   @id @default(cuid())
  userId         String   @unique
  fullName       String
  phone          String
  defaultAddress String?
  defaultAreaId  String?

  user           User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  defaultArea    ServiceArea? @relation(fields: [defaultAreaId], references: [id])
  bookings       Booking[]

  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("customers")
}

model Provider {
  id             String               @id @default(cuid())
  userId         String               @unique
  fullName       String
  phone          String
  status         ProviderStatus       @default(PENDING_APPROVAL)
  availability   ProviderAvailability @default(OFFLINE)

  rating         Float                @default(0)
  completedJobs  Int                  @default(0)
  cancelledJobs  Int                  @default(0)
  responseCount  Int                  @default(0)
  acceptedCount  Int                  @default(0)
  priority       Int                  @default(0)
  isVerified     Boolean              @default(false)

  user           User                 @relation(fields: [userId], references: [id], onDelete: Cascade)
  categories     ProviderCategory[]
  areas          ProviderArea[]
  assignments    BookingAssignment[]
  assignedBookings Booking[]          @relation("AssignedProviderBookings")

  createdAt      DateTime             @default(now())
  updatedAt      DateTime             @updatedAt

  @@map("providers")
}

model ServiceCategory {
  id                String   @id @default(cuid())
  name              String
  slug              String   @unique
  description       String?
  basePrice         Int?
  inspectionCharge  Int?
  estimatedDuration Int?
  isActive          Boolean  @default(true)

  providers         ProviderCategory[]
  bookings          Booking[]

  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  @@map("service_categories")
}

model ServiceArea {
  id           String   @id @default(cuid())
  name         String
  slug         String   @unique
  city         String   @default("Dhaka")
  zone         String?
  isActive     Boolean  @default(true)

  providers    ProviderArea[]
  bookings     Booking[]
  customers    Customer[]

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@map("service_areas")
}

model ProviderCategory {
  id          String   @id @default(cuid())
  providerId String
  categoryId String

  provider    Provider        @relation(fields: [providerId], references: [id], onDelete: Cascade)
  category    ServiceCategory @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())

  @@unique([providerId, categoryId])
  @@map("provider_categories")
}

model ProviderArea {
  id          String   @id @default(cuid())
  providerId String
  areaId      String

  provider    Provider    @relation(fields: [providerId], references: [id], onDelete: Cascade)
  area        ServiceArea @relation(fields: [areaId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())

  @@unique([providerId, areaId])
  @@map("provider_areas")
}

model Booking {
  id                 String        @id @default(cuid())
  bookingCode        String        @unique
  customerId         String
  categoryId         String
  areaId             String
  assignedProviderId String?

  applianceType      String?
  problemDescription String
  address            String
  preferredDate      DateTime?
  preferredTimeSlot  String?

  status             BookingStatus @default(PENDING)
  estimatedPrice     Int?
  finalPrice         Int?

  cancelReason       String?
  completedAt        DateTime?

  customer           Customer        @relation(fields: [customerId], references: [id], onDelete: Cascade)
  category           ServiceCategory @relation(fields: [categoryId], references: [id])
  area               ServiceArea     @relation(fields: [areaId], references: [id])
  assignedProvider   Provider?       @relation("AssignedProviderBookings", fields: [assignedProviderId], references: [id])

  assignments        BookingAssignment[]
  statusHistory      BookingStatusHistory[]
  notifications      Notification[]

  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  @@index([status])
  @@index([customerId])
  @@index([categoryId])
  @@index([areaId])
  @@index([assignedProviderId])
  @@map("bookings")
}

model BookingAssignment {
  id             String           @id @default(cuid())
  bookingId      String
  providerId     String
  status         AssignmentStatus @default(PENDING)

  sequenceNumber Int
  offeredAt      DateTime         @default(now())
  expiresAt      DateTime
  respondedAt    DateTime?
  responseNote   String?

  booking        Booking          @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  provider       Provider         @relation(fields: [providerId], references: [id], onDelete: Cascade)

  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt

  @@unique([bookingId, providerId])
  @@unique([bookingId, sequenceNumber])
  @@index([status])
  @@index([expiresAt])
  @@index([providerId])
  @@map("booking_assignments")
}

model BookingStatusHistory {
  id              String         @id @default(cuid())
  bookingId       String
  fromStatus      BookingStatus?
  toStatus        BookingStatus
  changedByUserId String?
  actorType       ActorType
  note            String?

  booking         Booking        @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  changedByUser   User?          @relation(fields: [changedByUserId], references: [id])

  createdAt       DateTime       @default(now())

  @@index([bookingId])
  @@index([createdAt])
  @@map("booking_status_history")
}

model Notification {
  id        String           @id @default(cuid())
  userId    String
  bookingId String?
  type      NotificationType
  title     String
  message   String
  isRead    Boolean          @default(false)
  readAt    DateTime?

  user      User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  booking   Booking?         @relation(fields: [bookingId], references: [id], onDelete: Cascade)

  createdAt DateTime         @default(now())

  @@index([userId])
  @@index([bookingId])
  @@index([isRead])
  @@map("notifications")
}
```

---

# 7. Important Indexes

Add indexes for common queries.

## Booking Queries

```txt
bookings.status
bookings.customerId
bookings.categoryId
bookings.areaId
bookings.assignedProviderId
bookings.createdAt
```

## Assignment Queries

```txt
booking_assignments.status
booking_assignments.expiresAt
booking_assignments.providerId
booking_assignments.bookingId
```

## Notification Queries

```txt
notifications.userId
notifications.isRead
notifications.bookingId
notifications.createdAt
```

---

# 8. Seed Data

Seed these during development.

## 8.1 Service Categories

```txt
AC Repair
AC Jet Wash
Refrigerator Repair
Washing Machine Repair
Oven Repair
Geyser Repair
Electrical Service
```

## 8.2 Service Areas

```txt
Mirpur
Shewrapara
Uttara
Dhanmondi
Mohammadpur
Banani
Gulshan
Badda
Rampura
Jatrabari
```

## 8.3 Test Users

Create test users for development:

```txt
admin@fixflow.test
customer@fixflow.test
provider1@fixflow.test
provider2@fixflow.test
provider3@fixflow.test
```

## 8.4 Test Providers

Provider 1:

```txt
Category: AC Repair, AC Jet Wash
Area: Mirpur, Shewrapara
Status: APPROVED
Availability: AVAILABLE
Priority: 10
Rating: 4.8
```

Provider 2:

```txt
Category: AC Repair, Refrigerator Repair
Area: Mirpur, Uttara
Status: APPROVED
Availability: AVAILABLE
Priority: 5
Rating: 4.5
```

Provider 3:

```txt
Category: Washing Machine Repair, Oven Repair
Area: Dhanmondi, Mohammadpur
Status: APPROVED
Availability: AVAILABLE
Priority: 3
Rating: 4.2
```

---

# 9. Key Business Rules

## 9.1 Customer Booking Rule

When customer creates a booking:

```txt
booking.status = SEARCHING_PROVIDER
```

Then dispatch should start.

## 9.2 Provider Eligibility Rule

Provider is eligible when:

```txt
provider.status = APPROVED
provider.availability = AVAILABLE
provider supports booking category
provider covers booking area
provider has not already rejected/expired this booking
provider has no active assigned booking
```

## 9.3 Assignment Expiry Rule

If current time is greater than `expiresAt` and assignment status is `PENDING`:

```txt
assignment.status = EXPIRED
```

Then offer booking to next eligible provider.

## 9.4 Accept Rule

A provider can accept only if:

```txt
assignment.status = PENDING
assignment.expiresAt > now
booking.status = OFFERED_TO_PROVIDER
provider.status = APPROVED
provider.availability = AVAILABLE
```

After accept:

```txt
assignment.status = ACCEPTED
booking.status = ACCEPTED
booking.assignedProviderId = provider.id
provider.availability = BUSY
```

## 9.5 Reject Rule

After reject:

```txt
assignment.status = REJECTED
offer booking to next provider
```

## 9.6 No Provider Rule

If no eligible provider exists:

```txt
booking.status = ADMIN_INTERVENTION_REQUIRED
```

Admin gets notification.

## 9.7 Complete Rule

When provider completes job:

```txt
booking.status = COMPLETED
booking.completedAt = now
provider.availability = AVAILABLE
provider.completedJobs += 1
```

---

# 10. Data Access Rules

## Customer

Customer can access only:

```txt
Own customer profile
Own bookings
Own booking status history
Own notifications
```

## Provider

Provider can access only:

```txt
Own provider profile
Own job offers
Own assigned bookings
Own notifications
```

Provider cannot see full customer contact details before accepting.

## Admin

Admin can access:

```txt
All users
All customers
All providers
All bookings
All assignments
All categories
All areas
All notifications relevant to operations
```

---

# 11. Prisma Implementation Notes

Use `cuid()` for IDs in MVP.

Use `@@map()` to keep database table names snake_case.

Use indexes early for dispatch-related queries.

Use database transactions for critical operations:

```txt
createBooking + createStatusHistory + dispatchStart
acceptAssignment + updateBooking + updateProvider + createStatusHistory + createNotification
expireAssignment + createNextAssignment + createNotification
```

Critical dispatch actions should be atomic to avoid double assignment bugs.

---

# 12. What Not To Do

Do not:

```txt
Store bookings inside a JSON blob
Skip booking_assignments table
Skip booking_status_history table
Use only frontend status changes
Allow provider to accept expired offers
Allow unapproved providers to receive jobs
Allow provider to see all bookings
Create payment tables before MVP dispatch works
Create chat tables before MVP dispatch works
Create mobile push token table before notification MVP works
```

---

# 13. MVP Schema Completion Checklist

Schema is ready when:

```txt
All enums are defined
All MVP tables are defined
Relations are working
Indexes are added
Seed data exists
Admin/customer/provider test data exists
Booking can be created
Assignment can be created
Status history can be recorded
Notification can be created
Provider-category matching is possible
Provider-area matching is possible
```
