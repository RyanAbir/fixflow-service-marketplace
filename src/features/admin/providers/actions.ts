"use server";

import { AdminActionType, ProviderAvailabilityStatus, ProviderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";
import { approveProviderSchema, suspendProviderSchema } from "./schema";
import type { AdminProviderActionState } from "./types";

function toOptionalValue(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function revalidateAdminProviderPaths(providerId: string) {
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/providers");
  revalidatePath(`/admin/providers/${providerId}`);
  revalidatePath("/provider/dashboard");
  revalidatePath("/provider/profile");
  revalidatePath("/provider/availability");
}

export async function approveProviderAction(
  _: AdminProviderActionState,
  formData: FormData,
): Promise<AdminProviderActionState> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = approveProviderSchema.safeParse({
    providerId: formData.get("providerId"),
    note: toOptionalValue(formData.get("note")),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const provider = await prisma.providerProfile.findUnique({
    where: { id: parsed.data.providerId },
    select: {
      id: true,
      status: true,
      availability: true,
    },
  });

  if (!provider) {
    return {
      success: false,
      message: "This provider was not found.",
      fieldErrors: { providerId: ["This provider was not found."] },
    };
  }

  if (provider.status === ProviderStatus.APPROVED) {
    return {
      success: true,
      message: "Provider is already approved.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.providerProfile.update({
        where: { id: provider.id },
        data: {
          status: ProviderStatus.APPROVED,
        },
      });

      await tx.adminActionLog.create({
        data: {
          adminUserId: admin.id,
          actionType: AdminActionType.APPROVE_PROVIDER,
          targetProviderId: provider.id,
          note: parsed.data.note ?? "Provider approved by admin.",
          metadata: {
            previousStatus: provider.status,
            nextStatus: ProviderStatus.APPROVED,
            availability: provider.availability,
          },
        },
      });
    });
  } catch {
    return {
      success: false,
      message: "Unable to approve provider. Please try again.",
    };
  }

  revalidateAdminProviderPaths(provider.id);

  return {
    success: true,
    message: "Provider approved.",
  };
}

export async function suspendProviderAction(
  _: AdminProviderActionState,
  formData: FormData,
): Promise<AdminProviderActionState> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = suspendProviderSchema.safeParse({
    providerId: formData.get("providerId"),
    note: toOptionalValue(formData.get("note")),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const provider = await prisma.providerProfile.findUnique({
    where: { id: parsed.data.providerId },
    select: {
      id: true,
      status: true,
      availability: true,
    },
  });

  if (!provider) {
    return {
      success: false,
      message: "This provider was not found.",
      fieldErrors: { providerId: ["This provider was not found."] },
    };
  }

  if (
    provider.status === ProviderStatus.SUSPENDED &&
    provider.availability === ProviderAvailabilityStatus.OFFLINE
  ) {
    return {
      success: true,
      message: "Provider is already suspended.",
    };
  }

  const note = parsed.data.note ?? "Provider suspended by admin.";

  try {
    await prisma.$transaction(async (tx) => {
      await tx.providerProfile.update({
        where: { id: provider.id },
        data: {
          status: ProviderStatus.SUSPENDED,
          availability: ProviderAvailabilityStatus.OFFLINE,
        },
      });

      await tx.providerAvailability.create({
        data: {
          providerId: provider.id,
          status: ProviderAvailabilityStatus.OFFLINE,
          reason: note,
        },
      });

      await tx.adminActionLog.create({
        data: {
          adminUserId: admin.id,
          actionType: AdminActionType.SUSPEND_PROVIDER,
          targetProviderId: provider.id,
          note,
          metadata: {
            previousStatus: provider.status,
            nextStatus: ProviderStatus.SUSPENDED,
            previousAvailability: provider.availability,
            nextAvailability: ProviderAvailabilityStatus.OFFLINE,
          },
        },
      });
    });
  } catch {
    return {
      success: false,
      message: "Unable to suspend provider. Please try again.",
    };
  }

  revalidateAdminProviderPaths(provider.id);

  return {
    success: true,
    message: "Provider suspended.",
  };
}
