"use server";

import { BookingStatus, Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";
import { offerBookingToNextProvider } from "@/features/dispatch";
import { createBookingSchema } from "./schema";
import type { BookingActionState } from "./types";

const GENERIC_BOOKING_ERROR = "Unable to create booking. Please try again.";

function toOptionalValue(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function generateBookingCode() {
  const today = new Date();
  const datePart = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("");
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();

  return `FF-${datePart}-${randomPart}`;
}

async function createBookingWithUniqueCode(input: {
  customerId: string;
  userId: string;
  categoryId: string;
  serviceId?: string;
  areaId: string;
  applianceType?: string;
  problemDescription: string;
  address: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
}) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(async (tx) => {
        const createdBooking = await tx.booking.create({
          data: {
            bookingCode: generateBookingCode(),
            customerId: input.customerId,
            categoryId: input.categoryId,
            serviceId: input.serviceId,
            areaId: input.areaId,
            applianceType: input.applianceType,
            problemDescription: input.problemDescription,
            address: input.address,
            preferredDate: input.preferredDate ? new Date(input.preferredDate) : undefined,
            preferredTimeSlot: input.preferredTimeSlot,
            status: BookingStatus.SEARCHING_PROVIDER,
          },
          select: { id: true },
        });

        await tx.bookingStatusHistory.create({
          data: {
            bookingId: createdBooking.id,
            fromStatus: null,
            toStatus: BookingStatus.SEARCHING_PROVIDER,
            changedByUserId: input.userId,
            note: "Booking created by customer",
          },
        });

        return createdBooking;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        attempt < 2
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new Error("Unable to generate a unique booking code.");
}

export async function createBookingAction(_: BookingActionState, formData: FormData): Promise<BookingActionState> {
  const user = await requireRole(["CUSTOMER"]);
  const parsed = createBookingSchema.safeParse({
    categoryId: formData.get("categoryId"),
    serviceId: toOptionalValue(formData.get("serviceId")),
    areaId: formData.get("areaId"),
    applianceType: toOptionalValue(formData.get("applianceType")),
    problemDescription: formData.get("problemDescription"),
    address: formData.get("address"),
    preferredDate: toOptionalValue(formData.get("preferredDate")),
    preferredTimeSlot: toOptionalValue(formData.get("preferredTimeSlot")),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const input = parsed.data;
  const customer = await prisma.customerProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  if (!customer) {
    return {
      success: false,
      message: "Customer profile was not found.",
    };
  }

  const [category, area, service] = await Promise.all([
    prisma.serviceCategory.findFirst({
      where: { id: input.categoryId, isActive: true },
      select: { id: true },
    }),
    prisma.serviceArea.findFirst({
      where: { id: input.areaId, isActive: true },
      select: { id: true },
    }),
    input.serviceId
      ? prisma.service.findFirst({
          where: { id: input.serviceId, categoryId: input.categoryId, isActive: true },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  if (!category) {
    return {
      success: false,
      message: "Please select an active service category.",
      fieldErrors: { categoryId: ["Please select an active service category."] },
    };
  }

  if (!area) {
    return {
      success: false,
      message: "Please select an active service area.",
      fieldErrors: { areaId: ["Please select an active service area."] },
    };
  }

  if (input.serviceId && !service) {
    return {
      success: false,
      message: "Please select an active service for the selected category.",
      fieldErrors: { serviceId: ["Please select an active service for the selected category."] },
    };
  }

  let bookingId: string;

  try {
    const booking = await createBookingWithUniqueCode({
      customerId: customer.id,
      userId: user.id,
      categoryId: input.categoryId,
      serviceId: input.serviceId,
      areaId: input.areaId,
      applianceType: input.applianceType,
      problemDescription: input.problemDescription,
      address: input.address,
      preferredDate: input.preferredDate,
      preferredTimeSlot: input.preferredTimeSlot,
    });

    bookingId = booking.id;
  } catch {
    return {
      success: false,
      message: GENERIC_BOOKING_ERROR,
    };
  }

  const dispatchResult = await offerBookingToNextProvider(bookingId);

  if (!dispatchResult.success) {
    console.error("Booking created but initial dispatch did not complete.", {
      bookingId,
      dispatchResult,
    });
  }

  redirect(`/customer/bookings/${bookingId}`);
}
