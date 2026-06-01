import { type UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/db/prisma";
import { createClient } from "@/lib/supabase/server";

export type CurrentAppUser = {
  id: string;
  supabaseAuthId: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: UserRole;
};

export function getRoleRedirectPath(role: UserRole) {
  switch (role) {
    case "CUSTOMER":
      return "/customer/dashboard";
    case "PROVIDER":
      return "/provider/dashboard";
    case "ADMIN":
      return "/admin/dashboard";
    default:
      return "/login";
  }
}

export async function getSupabaseSession() {
  const supabase = createClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  return { session, error };
}

export async function getCurrentUser(): Promise<CurrentAppUser | null> {
  const supabase = createClient();
  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !authUser) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { supabaseAuthId: authUser.id },
    select: {
      id: true,
      supabaseAuthId: true,
      email: true,
      name: true,
      phone: true,
      role: true,
    },
  });

  if (!dbUser) {
    return null;
  }

  return dbUser;
}

export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await requireAuth();

  if (!allowedRoles.includes(user.role)) {
    redirect(getRoleRedirectPath(user.role));
  }

  return user;
}
