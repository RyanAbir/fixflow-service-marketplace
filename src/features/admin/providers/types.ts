import type { AdminActionType, ProviderAvailabilityStatus, ProviderStatus } from "@prisma/client";

export type AdminProviderActionState = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const ADMIN_PROVIDER_DEFAULT_STATE: AdminProviderActionState = {
  success: false,
};

export type AdminProvidersListItem = {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  status: ProviderStatus;
  availability: ProviderAvailabilityStatus;
  categoryCount: number;
  areaCount: number;
  createdAt: Date;
};

export type AdminProviderSummary = {
  totalProviders: number;
  pendingProviders: number;
  approvedProviders: number;
  suspendedProviders: number;
};

export type AdminProviderLogItem = {
  id: string;
  actionType: AdminActionType;
  note: string | null;
  createdAt: Date;
  adminUser: {
    id: string;
    email: string;
    name: string | null;
  };
};

export type AdminProviderDetails = {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  status: ProviderStatus;
  availability: ProviderAvailabilityStatus;
  rating: number;
  completedJobs: number;
  cancelledJobs: number;
  responseCount: number;
  acceptedCount: number;
  priority: number;
  isVerified: boolean;
  createdAt: Date;
  categories: Array<{
    id: string;
    name: string;
    isActive: boolean;
  }>;
  areas: Array<{
    id: string;
    name: string;
    city: string;
    zone: string | null;
    isActive: boolean;
  }>;
  logs: AdminProviderLogItem[];
};
