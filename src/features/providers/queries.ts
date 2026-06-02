import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";

export async function getProviderProfile() {
  const user = await requireRole(["PROVIDER"]);

  const provider = await prisma.providerProfile.findUnique({
    where: { userId: user.id },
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
