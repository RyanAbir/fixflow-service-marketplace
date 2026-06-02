"use server";

import { ProviderAvailabilityStatus, ProviderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";
import { updateProviderAvailabilitySchema, updateProviderProfileSchema } from "./schema";
import type { ProviderActionState } from "./types";

const GENERIC_PROVIDER_ERROR = "Unable to update provider profile. Please try again.";

function getSelectedValues(formData: FormData, name: string) {
  return formData
    .getAll(name)
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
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
