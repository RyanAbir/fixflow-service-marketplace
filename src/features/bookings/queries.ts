import { notFound } from "next/navigation";
import { prisma } from "@/db/prisma";
import { requireRole } from "@/features/auth/server/auth";

async function requireCustomerProfile() {
  const user = await requireRole(["CUSTOMER"]);

  const customer = await prisma.customerProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  if (!customer) {
    throw new Error("Customer profile was not found.");
  }

  return { user, customer };
}

export async function getBookingFormOptions() {
  await requireRole(["CUSTOMER"]);

  const [categories, services, areas] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, basePrice: true, inspectionCharge: true },
    }),
    prisma.service.findMany({
      where: { isActive: true, category: { isActive: true } },
      orderBy: { name: "asc" },
      select: { id: true, categoryId: true, name: true },
    }),
    prisma.serviceArea.findMany({
      where: { isActive: true },
      orderBy: [{ city: "asc" }, { name: "asc" }],
      select: { id: true, name: true, city: true, zone: true },
    }),
  ]);

  return { categories, services, areas };
}

export async function getCustomerBookings() {
  const { customer } = await requireCustomerProfile();

  return prisma.booking.findMany({
    where: { customerId: customer.id },
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { id: true, name: true } },
      service: { select: { id: true, name: true } },
      area: { select: { id: true, name: true, city: true } },
      assignedProvider: { select: { id: true, fullName: true, rating: true } },
    },
  });
}

export async function getCustomerBookingDetails(bookingId: string) {
  const { customer } = await requireCustomerProfile();

  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      customerId: customer.id,
    },
    include: {
      category: { select: { id: true, name: true } },
      service: { select: { id: true, name: true } },
      area: { select: { id: true, name: true, city: true, zone: true } },
      assignedProvider: { select: { id: true, fullName: true, phone: true, rating: true } },
      statusHistory: {
        orderBy: { createdAt: "asc" },
        include: {
          changedByUser: { select: { id: true, role: true, name: true } },
        },
      },
    },
  });

  if (!booking) {
    notFound();
  }

  return booking;
}
