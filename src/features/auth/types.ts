export type AuthActionState = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export const AUTH_DEFAULT_STATE: AuthActionState = {
  success: false,
};
