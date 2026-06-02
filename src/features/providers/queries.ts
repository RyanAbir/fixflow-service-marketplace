import { JobOfferStatus } from "@prisma/client";
import { notFound } from "next/navigation";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";

async function requireProviderContext() {
  const user = await requireRole(["PROVIDER"]);

  const provider = await prisma.providerProfile.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      userId: true,
      status: true,
      availability: true,
    },
  });

  if (!provider) {
    throw new Error("Provider profile was not found.");
  }

  return { user, provider };
}

export async function getProviderProfile() {
  const { provider: providerContext } = await requireProviderContext();

  const provider = await prisma.providerProfile.findUnique({
    where: { id: providerContext.id },
    include: {
      serviceCategories: {
        include: {
          category: { select: { id: true, name: true, isActive: true } },
        },
        orderBy: { category: { name: "asc" } },
      },
      serviceAreas: {
        include: {
          area: { select: { id: true, name: true, city: true, zone: true, isActive: true } },
        },
        orderBy: { area: { name: "asc" } },
      },
    },
  });

  if (!provider) {
    throw new Error("Provider profile was not found.");
  }

  return provider;
}

export async function getProviderOnboardingOptions() {
  await requireRole(["PROVIDER"]);

  const [categories, areas] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, description: true },
    }),
    prisma.serviceArea.findMany({
      where: { isActive: true },
      orderBy: [{ city: "asc" }, { name: "asc" }],
      select: { id: true, name: true, city: true, zone: true },
    }),
  ]);

  return { categories, areas };
}

export async function getProviderJobOffers() {
  const { provider } = await requireProviderContext();

  return prisma.jobOffer.findMany({
    where: {
      providerId: provider.id,
      status: JobOfferStatus.PENDING,
    },
    orderBy: { offeredAt: "desc" },
    include: {
      booking: {
        select: {
          id: true,
          bookingCode: true,
          status: true,
          applianceType: true,
          problemDescription: true,
          preferredDate: true,
          preferredTimeSlot: true,
          category: { select: { id: true, name: true } },
          service: { select: { id: true, name: true } },
          area: { select: { id: true, name: true, city: true, zone: true } },
        },
      },
    },
  });
}

export async function getProviderJobOfferDetails(jobOfferId: string) {
  const { provider } = await requireProviderContext();

  const jobOffer = await prisma.jobOffer.findFirst({
    where: {
      id: jobOfferId,
      providerId: provider.id,
    },
    include: {
      booking: {
        include: {
          category: { select: { id: true, name: true } },
          service: { select: { id: true, name: true } },
          area: { select: { id: true, name: true, city: true, zone: true } },
          statusHistory: {
            orderBy: { createdAt: "asc" },
            include: {
              changedByUser: { select: { id: true, role: true, name: true } },
            },
          },
        },
      },
    },
  });

  if (!jobOffer) {
    notFound();
  }

  return jobOffer;
}
