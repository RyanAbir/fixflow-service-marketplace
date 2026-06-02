import { ProviderStatus } from "@prisma/client";
import { notFound } from "next/navigation";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";
import type { AdminProviderDetails, AdminProviderSummary, AdminProvidersListItem } from "./types";

const providerStatusOrder: Record<ProviderStatus, number> = {
  PENDING_APPROVAL: 0,
  APPROVED: 1,
  SUSPENDED: 2,
};

export async function getAdminProviderSummary(): Promise<AdminProviderSummary> {
  await requireRole(["ADMIN"]);

  const [totalProviders, pendingProviders, approvedProviders, suspendedProviders] = await Promise.all([
    prisma.providerProfile.count(),
    prisma.providerProfile.count({ where: { status: ProviderStatus.PENDING_APPROVAL } }),
    prisma.providerProfile.count({ where: { status: ProviderStatus.APPROVED } }),
    prisma.providerProfile.count({ where: { status: ProviderStatus.SUSPENDED } }),
  ]);

  return {
    totalProviders,
    pendingProviders,
    approvedProviders,
    suspendedProviders,
  };
}

export async function getAdminProviders(): Promise<AdminProvidersListItem[]> {
  await requireRole(["ADMIN"]);

  const providers = await prisma.providerProfile.findMany({
    include: {
      user: {
        select: {
          id: true,
          email: true,
        },
      },
      _count: {
        select: {
          serviceCategories: true,
          serviceAreas: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return providers
    .sort((a, b) => {
      const statusDifference = providerStatusOrder[a.status] - providerStatusOrder[b.status];

      if (statusDifference !== 0) {
        return statusDifference;
      }

      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .map((provider) => ({
      id: provider.id,
      userId: provider.user.id,
      email: provider.user.email,
      fullName: provider.fullName,
      phone: provider.phone,
      status: provider.status,
      availability: provider.availability,
      categoryCount: provider._count.serviceCategories,
      areaCount: provider._count.serviceAreas,
      createdAt: provider.createdAt,
    }));
}

export async function getAdminProviderDetails(providerId: string): Promise<AdminProviderDetails> {
  await requireRole(["ADMIN"]);

  const provider = await prisma.providerProfile.findUnique({
    where: { id: providerId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
        },
      },
      serviceCategories: {
        include: {
          category: {
            select: {
              id: true,
              name: true,
              isActive: true,
            },
          },
        },
        orderBy: {
          category: { name: "asc" },
        },
      },
      serviceAreas: {
        include: {
          area: {
            select: {
              id: true,
              name: true,
              city: true,
              zone: true,
              isActive: true,
            },
          },
        },
        orderBy: [{ area: { city: "asc" } }, { area: { name: "asc" } }],
      },
    },
  });

  if (!provider) {
    notFound();
  }

  const logs = await prisma.adminActionLog.findMany({
    where: { targetProviderId: provider.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      adminUser: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return {
    id: provider.id,
    userId: provider.user.id,
    email: provider.user.email,
    fullName: provider.fullName,
    phone: provider.phone,
    status: provider.status,
    availability: provider.availability,
    rating: provider.rating,
    completedJobs: provider.completedJobs,
    cancelledJobs: provider.cancelledJobs,
    responseCount: provider.responseCount,
    acceptedCount: provider.acceptedCount,
    priority: provider.priority,
    isVerified: provider.isVerified,
    createdAt: provider.createdAt,
    categories: provider.serviceCategories.map((link) => link.category),
    areas: provider.serviceAreas.map((link) => link.area),
    logs,
  };
}
