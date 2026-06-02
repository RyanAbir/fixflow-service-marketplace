import { BookingStatus, JobOfferStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/db/prisma";
import { findEligibleProvidersForBooking } from "./queries";
import type { DispatchOfferResult, EligibleDispatchProvider } from "./types";

const INITIAL_DISPATCHABLE_STATUSES: BookingStatus[] = [BookingStatus.SEARCHING_PROVIDER];
const OFFER_EXPIRY_SECONDS = 180;
const DISPATCH_EXPIRY_WINDOW_MS = OFFER_EXPIRY_SECONDS * 1000;

function buildDispatchExpiryDate() {
  return new Date(Date.now() + DISPATCH_EXPIRY_WINDOW_MS);
}

async function createInitialJobOffer(
  tx: Prisma.TransactionClient,
  input: {
    bookingId: string;
    provider: EligibleDispatchProvider;
    fromStatus: BookingStatus;
  },
): Promise<DispatchOfferResult> {
  const now = new Date();
  const expiresAt = buildDispatchExpiryDate();
  const nextSequenceNumber =
    ((await tx.jobOffer.aggregate({
      where: { bookingId: input.bookingId },
      _max: { sequenceNumber: true },
    }))._max.sequenceNumber ?? 0) + 1;

  const jobOffer = await tx.jobOffer.create({
    data: {
      bookingId: input.bookingId,
      providerId: input.provider.id,
      status: JobOfferStatus.PENDING,
      sequenceNumber: nextSequenceNumber,
      offeredAt: now,
      expiresAt,
    },
    select: {
      id: true,
    },
  });

  await tx.booking.update({
    where: { id: input.bookingId },
    data: {
      status: BookingStatus.OFFERED_TO_PROVIDER,
    },
  });

  await tx.bookingStatusHistory.create({
    data: {
      bookingId: input.bookingId,
      fromStatus: input.fromStatus,
      toStatus: BookingStatus.OFFERED_TO_PROVIDER,
      changedByUserId: null,
      note: "Booking offered to provider",
    },
  });

  await tx.notification.create({
    data: {
      userId: input.provider.userId,
      bookingId: input.bookingId,
      type: "NEW_JOB_OFFER",
      title: "New job offer",
      message: "You have a new service request waiting for response.",
    },
  });

  return {
    success: true,
    status: "OFFERED",
    assignmentId: jobOffer.id,
    providerId: input.provider.id,
  };
}

async function handleNoProviderFound(
  tx: Prisma.TransactionClient,
  input: {
    bookingId: string;
    fromStatus: BookingStatus;
  },
): Promise<DispatchOfferResult> {
  await tx.booking.update({
    where: { id: input.bookingId },
    data: {
      status: BookingStatus.ADMIN_INTERVENTION_REQUIRED,
    },
  });

  await tx.bookingStatusHistory.create({
    data: {
      bookingId: input.bookingId,
      fromStatus: input.fromStatus,
      toStatus: BookingStatus.ADMIN_INTERVENTION_REQUIRED,
      changedByUserId: null,
      note: "No eligible provider found during dispatch",
    },
  });

  return {
    success: true,
    status: "ADMIN_INTERVENTION_REQUIRED",
  };
}

export async function offerBookingToNextProvider(bookingId: string): Promise<DispatchOfferResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        select: {
          id: true,
          status: true,
          assignedProviderId: true,
          categoryId: true,
          areaId: true,
        },
      });

      if (!booking) {
        return {
          success: false,
          status: "SKIPPED",
          reason: "BOOKING_NOT_FOUND",
          error: "Booking not found.",
        };
      }

      if (booking.assignedProviderId) {
        return {
          success: true,
          status: "SKIPPED",
          reason: "BOOKING_ALREADY_ASSIGNED",
          providerId: booking.assignedProviderId,
        };
      }

      if (!INITIAL_DISPATCHABLE_STATUSES.includes(booking.status)) {
        return {
          success: true,
          status: "SKIPPED",
          reason: "BOOKING_NOT_DISPATCHABLE",
        };
      }

      const pendingJobOffer = await tx.jobOffer.findFirst({
        where: {
          bookingId,
          status: JobOfferStatus.PENDING,
        },
        select: {
          id: true,
          providerId: true,
        },
      });

      if (pendingJobOffer) {
        return {
          success: true,
          status: "SKIPPED",
          reason: "PENDING_JOB_OFFER_EXISTS",
          assignmentId: pendingJobOffer.id,
          providerId: pendingJobOffer.providerId,
        };
      }

      const eligibleProviders = await findEligibleProvidersForBooking(
        {
          bookingId,
          categoryId: booking.categoryId,
          areaId: booking.areaId,
        },
        tx,
      );

      if (eligibleProviders.length === 0) {
        return await handleNoProviderFound(tx, {
          bookingId,
          fromStatus: booking.status,
        });
      }

      return await createInitialJobOffer(tx, {
        bookingId,
        provider: eligibleProviders[0],
        fromStatus: booking.status,
      });
    });
  } catch (error) {
    console.error("Initial dispatch failed.", { bookingId, error });

    return {
      success: false,
      status: "SKIPPED",
      error: "Initial dispatch failed.",
    };
  }
}
