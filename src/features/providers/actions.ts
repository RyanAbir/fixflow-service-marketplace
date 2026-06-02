"use server";

import { BookingStatus, JobOfferStatus, ProviderAvailabilityStatus, ProviderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";
import {
  acceptJobOfferSchema,
  rejectJobOfferSchema,
  updateProviderAvailabilitySchema,
  updateProviderProfileSchema,
} from "./schema";
import type { ProviderActionState } from "./types";

const GENERIC_PROVIDER_ERROR = "Unable to update provider profile. Please try again.";

function getSelectedValues(formData: FormData, name: string) {
  return formData
    .getAll(name)
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
}

function toOptionalValue(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

async function requireProviderProfile(userId: string) {
  const provider = await prisma.providerProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      status: true,
      availability: true,
    },
  });

  if (!provider) {
    throw new Error("Provider profile was not found.");
  }

  return provider;
}

function revalidateProviderJobPaths(jobOfferId: string, bookingId: string) {
  revalidatePath("/provider/dashboard");
  revalidatePath("/provider/jobs");
  revalidatePath(`/provider/jobs/${jobOfferId}`);
  revalidatePath("/provider/availability");
  revalidatePath("/customer/dashboard");
  revalidatePath("/customer/bookings");
  revalidatePath(`/customer/bookings/${bookingId}`);
}

export async function updateProviderProfileAction(
  _: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const user = await requireRole(["PROVIDER"]);
  const parsed = updateProviderProfileSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    categoryIds: getSelectedValues(formData, "categoryIds"),
    areaIds: getSelectedValues(formData, "areaIds"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const input = parsed.data;

  try {
    const provider = await requireProviderProfile(user.id);
    const [activeCategoriesCount, activeAreasCount] = await Promise.all([
      prisma.serviceCategory.count({
        where: {
          id: { in: input.categoryIds },
          isActive: true,
        },
      }),
      prisma.serviceArea.count({
        where: {
          id: { in: input.areaIds },
          isActive: true,
        },
      }),
    ]);

    if (activeCategoriesCount !== input.categoryIds.length) {
      return {
        success: false,
        message: "Please select only active service categories.",
        fieldErrors: { categoryIds: ["Please select only active service categories."] },
      };
    }

    if (activeAreasCount !== input.areaIds.length) {
      return {
        success: false,
        message: "Please select only active service areas.",
        fieldErrors: { areaIds: ["Please select only active service areas."] },
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.providerProfile.update({
        where: { id: provider.id },
        data: {
          fullName: input.fullName,
          phone: input.phone,
        },
      });

      await tx.providerServiceCategory.deleteMany({
        where: { providerId: provider.id },
      });
      await tx.providerServiceCategory.createMany({
        data: input.categoryIds.map((categoryId) => ({
          providerId: provider.id,
          categoryId,
        })),
      });

      await tx.providerServiceArea.deleteMany({
        where: { providerId: provider.id },
      });
      await tx.providerServiceArea.createMany({
        data: input.areaIds.map((areaId) => ({
          providerId: provider.id,
          areaId,
        })),
      });
    });
  } catch {
    return {
      success: false,
      message: GENERIC_PROVIDER_ERROR,
    };
  }

  revalidatePath("/provider/profile");
  revalidatePath("/provider/dashboard");

  return {
    success: true,
    message: "Provider profile updated.",
  };
}

export async function updateProviderAvailabilityAction(
  _: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const user = await requireRole(["PROVIDER"]);
  const parsed = updateProviderAvailabilitySchema.safeParse({
    availability: formData.get("availability"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please select a valid availability.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const requestedAvailability = parsed.data.availability;

  try {
    const provider = await requireProviderProfile(user.id);

    if (requestedAvailability === "AVAILABLE" && provider.status !== ProviderStatus.APPROVED) {
      return {
        success: false,
        message: "Your profile must be approved before going available.",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.providerProfile.update({
        where: { id: provider.id },
        data: { availability: requestedAvailability },
      });

      await tx.providerAvailability.create({
        data: {
          providerId: provider.id,
          status: requestedAvailability as ProviderAvailabilityStatus,
          reason: "Provider updated availability",
        },
      });
    });
  } catch {
    return {
      success: false,
      message: "Unable to update availability. Please try again.",
    };
  }

  revalidatePath("/provider/availability");
  revalidatePath("/provider/dashboard");

  return {
    success: true,
    message: "Availability updated.",
  };
}

export async function acceptJobOfferAction(
  _: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const user = await requireRole(["PROVIDER"]);
  const parsed = acceptJobOfferSchema.safeParse({
    jobOfferId: formData.get("jobOfferId"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please select a valid job offer.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const now = new Date();

  try {
    const result = await prisma.$transaction(async (tx) => {
      const provider = await tx.providerProfile.findUnique({
        where: { userId: user.id },
        select: {
          id: true,
          status: true,
          availability: true,
        },
      });

      if (!provider) {
        return {
          success: false as const,
          message: "Provider profile was not found.",
        };
      }

      const jobOffer = await tx.jobOffer.findUnique({
        where: { id: parsed.data.jobOfferId },
        include: {
          booking: {
            select: {
              id: true,
              status: true,
              assignedProviderId: true,
              customer: { select: { userId: true } },
            },
          },
        },
      });

      if (!jobOffer || jobOffer.providerId !== provider.id) {
        return {
          success: false as const,
          message: "This job offer was not found.",
          fieldErrors: { jobOfferId: ["This job offer was not found."] },
        };
      }

      if (provider.status !== ProviderStatus.APPROVED) {
        return {
          success: false as const,
          message: "Your provider account is not approved.",
        };
      }

      if (provider.availability !== ProviderAvailabilityStatus.AVAILABLE) {
        return {
          success: false as const,
          message: "You are not available to accept this job.",
        };
      }

      if (jobOffer.status !== JobOfferStatus.PENDING) {
        return {
          success: false as const,
          message: "This job is no longer available.",
        };
      }

      if (jobOffer.expiresAt <= now) {
        return {
          success: false as const,
          message: "This job offer has expired.",
        };
      }

      if (
        jobOffer.booking.status !== BookingStatus.OFFERED_TO_PROVIDER ||
        jobOffer.booking.assignedProviderId !== null
      ) {
        return {
          success: false as const,
          message: "This job is no longer available.",
        };
      }

      await tx.jobOffer.update({
        where: { id: jobOffer.id },
        data: {
          status: JobOfferStatus.ACCEPTED,
          respondedAt: now,
        },
      });

      await tx.booking.update({
        where: { id: jobOffer.booking.id },
        data: {
          status: BookingStatus.ACCEPTED,
          assignedProviderId: provider.id,
        },
      });

      await tx.providerProfile.update({
        where: { id: provider.id },
        data: {
          availability: ProviderAvailabilityStatus.BUSY,
          responseCount: { increment: 1 },
          acceptedCount: { increment: 1 },
        },
      });

      await tx.bookingStatusHistory.create({
        data: {
          bookingId: jobOffer.booking.id,
          fromStatus: BookingStatus.OFFERED_TO_PROVIDER,
          toStatus: BookingStatus.ACCEPTED,
          changedByUserId: user.id,
          note: "Provider accepted the job offer",
        },
      });

      await tx.notification.create({
        data: {
          userId: jobOffer.booking.customer.userId,
          bookingId: jobOffer.booking.id,
          type: "BOOKING_STATUS_UPDATED",
          title: "Booking accepted",
          message: "A provider accepted your service request.",
        },
      });

      return {
        success: true as const,
        bookingId: jobOffer.booking.id,
        jobOfferId: jobOffer.id,
      };
    });

    if (!result.success) {
      return {
        success: false,
        message: result.message,
        fieldErrors: "fieldErrors" in result ? result.fieldErrors : undefined,
      };
    }

    revalidateProviderJobPaths(result.jobOfferId, result.bookingId);
  } catch {
    return {
      success: false,
      message: "Unable to accept the job offer. Please try again.",
    };
  }

  redirect("/provider/jobs");
}

export async function rejectJobOfferAction(
  _: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const user = await requireRole(["PROVIDER"]);
  const parsed = rejectJobOfferSchema.safeParse({
    jobOfferId: formData.get("jobOfferId"),
    responseNote: toOptionalValue(formData.get("responseNote")),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const now = new Date();

  try {
    const result = await prisma.$transaction(async (tx) => {
      const provider = await tx.providerProfile.findUnique({
        where: { userId: user.id },
        select: {
          id: true,
        },
      });

      if (!provider) {
        return {
          success: false as const,
          message: "Provider profile was not found.",
        };
      }

      const jobOffer = await tx.jobOffer.findUnique({
        where: { id: parsed.data.jobOfferId },
        include: {
          booking: {
            select: {
              id: true,
              status: true,
              assignedProviderId: true,
            },
          },
        },
      });

      if (!jobOffer || jobOffer.providerId !== provider.id) {
        return {
          success: false as const,
          message: "This job offer was not found.",
          fieldErrors: { jobOfferId: ["This job offer was not found."] },
        };
      }

      if (jobOffer.status !== JobOfferStatus.PENDING) {
        return {
          success: false as const,
          message: "This job is no longer available.",
        };
      }

      if (
        jobOffer.booking.status !== BookingStatus.OFFERED_TO_PROVIDER ||
        jobOffer.booking.assignedProviderId !== null
      ) {
        return {
          success: false as const,
          message: "This job is no longer available.",
        };
      }

      await tx.jobOffer.update({
        where: { id: jobOffer.id },
        data: {
          status: JobOfferStatus.REJECTED,
          respondedAt: now,
          responseNote: parsed.data.responseNote,
        },
      });

      await tx.providerProfile.update({
        where: { id: provider.id },
        data: {
          responseCount: { increment: 1 },
        },
      });

      await tx.booking.update({
        where: { id: jobOffer.booking.id },
        data: {
          status: BookingStatus.SEARCHING_PROVIDER,
        },
      });

      await tx.bookingStatusHistory.create({
        data: {
          bookingId: jobOffer.booking.id,
          fromStatus: BookingStatus.OFFERED_TO_PROVIDER,
          toStatus: BookingStatus.SEARCHING_PROVIDER,
          changedByUserId: user.id,
          note: "Provider rejected the job offer",
        },
      });

      return {
        success: true as const,
        bookingId: jobOffer.booking.id,
        jobOfferId: jobOffer.id,
      };
    });

    if (!result.success) {
      return {
        success: false,
        message: result.message,
        fieldErrors: "fieldErrors" in result ? result.fieldErrors : undefined,
      };
    }

    revalidateProviderJobPaths(result.jobOfferId, result.bookingId);
  } catch {
    return {
      success: false,
      message: "Unable to reject the job offer. Please try again.",
    };
  }

  redirect("/provider/jobs");
}
