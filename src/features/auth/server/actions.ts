"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/db/prisma";
import { createClient } from "@/lib/supabase/server";
import { getRoleRedirectPath } from "./auth";
import { loginSchema, registerSchema } from "../schema";
import type { AuthActionState } from "../types";

const GENERIC_AUTH_ERROR = "Unable to complete authentication. Please try again.";
const SETUP_INCOMPLETE_ERROR = "Account setup is incomplete. Please contact support.";

export async function registerAction(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const input = parsed.data;

  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
  });

  const authUser = data.user;
  const authUserEmail = authUser?.email;

  if (error || !authUser?.id || !authUserEmail) {
    return {
      success: false,
      message: GENERIC_AUTH_ERROR,
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          supabaseAuthId: authUser.id,
          email: authUserEmail,
          role: input.role,
          name: input.fullName,
          phone: input.phone,
        },
      });

      if (input.role === "CUSTOMER") {
        await tx.customerProfile.create({
          data: {
            userId: user.id,
            fullName: input.fullName,
            phone: input.phone,
          },
        });
        return;
      }

      await tx.providerProfile.create({
        data: {
          userId: user.id,
          fullName: input.fullName,
          phone: input.phone,
        },
      });
    });
  } catch {
    await supabase.auth.signOut();
    return {
      success: false,
      message: GENERIC_AUTH_ERROR,
    };
  }

  redirect(getRoleRedirectPath(input.role));
}

export async function loginAction(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter valid credentials.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user?.id) {
    return {
      success: false,
      message: GENERIC_AUTH_ERROR,
    };
  }

  const dbUser = await prisma.user.findUnique({
    where: { supabaseAuthId: data.user.id },
    select: { role: true },
  });

  if (!dbUser) {
    await supabase.auth.signOut();
    return {
      success: false,
      message: SETUP_INCOMPLETE_ERROR,
    };
  }

  redirect(getRoleRedirectPath(dbUser.role));
}

export async function logoutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
