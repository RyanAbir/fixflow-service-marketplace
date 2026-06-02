import { cookies } from "next/headers";
import { createServerClient, type CookieOptionsWithName } from "@supabase/ssr";

function getEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

export function createClient() {
  const cookieStore = cookies();

  function trySetCookie(name: string, value: string, options: CookieOptionsWithName) {
    try {
      cookieStore.set({ name, value, ...options });
    } catch {
      // Server Components can read cookies but cannot write them.
    }
  }

  return createServerClient(getEnv("NEXT_PUBLIC_SUPABASE_URL"), getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptionsWithName) {
        trySetCookie(name, value, options);
      },
      remove(name: string, options: CookieOptionsWithName) {
        trySetCookie(name, "", options);
      },
    },
  });
}
