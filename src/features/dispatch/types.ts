export type EligibleDispatchProvider = {
  id: string;
  userId: string;
  fullName: string;
  priority: number;
  rating: number;
  completedJobs: number;
};

export type DispatchSkipReason =
  | "BOOKING_NOT_FOUND"
  | "BOOKING_NOT_DISPATCHABLE"
  | "BOOKING_ALREADY_ASSIGNED"
  | "PENDING_JOB_OFFER_EXISTS";

export type DispatchOfferResult = {
  success: boolean;
  status: "OFFERED" | "ADMIN_INTERVENTION_REQUIRED" | "SKIPPED";
  assignmentId?: string;
  providerId?: string;
  reason?: DispatchSkipReason;
  error?: string;
};
