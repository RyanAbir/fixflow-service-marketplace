export type BookingActionState = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const BOOKING_DEFAULT_STATE: BookingActionState = {
  success: false,
};
