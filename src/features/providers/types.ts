export type ProviderActionState = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const PROVIDER_DEFAULT_STATE: ProviderActionState = {
  success: false,
};
