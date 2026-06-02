import {
  BookingStatus,
  type Prisma,
  PrismaClient,
  ProviderAvailabilityStatus,
  ProviderStatus,
} from "@prisma/client";
import { prisma } from "@/db/prisma";
import type { EligibleDispatchProvider } from "./types";

type DispatchDbClient = Prisma.TransactionClient | PrismaClient;

const ACTIVE_BOOKING_STATUSES = [BookingStatus.ACCEPTED, BookingStatus.ON_THE_WAY, BookingStatus.WORK_STARTED];

export async function findEligibleProvidersForBooking(
  bookingId: string,
  db: DispatchDbClient = prisma,
): Promise<EligibleDispatchProvider[]> {
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    select: {
      categoryId: true,
      areaId: true,
    },
  });

  if (!booking) {
    return [];
  }

  return db.providerProfile.findMany({
    where: {
      status: ProviderStatus.APPROVED,
      availability: ProviderAvailabilityStatus.AVAILABLE,
      serviceCategories: {
        some: {
          categoryId: booking.categoryId,
        },
      },
      serviceAreas: {
        some: {
          areaId: booking.areaId,
        },
      },
      bookings: {
        none: {
          status: {
            in: ACTIVE_BOOKING_STATUSES,
          },
        },
      },
      jobOffers: {
        none: {
          bookingId,
        },
      },
    },
    orderBy: [
      { priority: "desc" },
      { rating: "desc" },
      { completedJobs: "desc" },
      { createdAt: "asc" },
    ],
    select: {
      id: true,
      userId: true,
      fullName: true,
      priority: true,
      rating: true,
      completedJobs: true,
    },
  });
}
