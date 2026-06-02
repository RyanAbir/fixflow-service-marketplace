import {
  BookingStatus,
  type Prisma,
  PrismaClient,
  ProviderAvailabilityStatus,
  ProviderStatus,
} from "@prisma/client";
import type { EligibleDispatchProvider } from "./types";

type DispatchDbClient = Prisma.TransactionClient | PrismaClient;

const ACTIVE_BOOKING_STATUSES = [BookingStatus.ACCEPTED, BookingStatus.ON_THE_WAY, BookingStatus.WORK_STARTED];

export async function findEligibleProvidersForBooking(
  input: {
    bookingId: string;
    categoryId: string;
    areaId: string;
  },
  db: DispatchDbClient,
): Promise<EligibleDispatchProvider[]> {
  return db.providerProfile.findMany({
    where: {
      status: ProviderStatus.APPROVED,
      availability: ProviderAvailabilityStatus.AVAILABLE,
      serviceCategories: {
        some: {
          categoryId: input.categoryId,
        },
      },
      serviceAreas: {
        some: {
          areaId: input.areaId,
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
          bookingId: input.bookingId,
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
