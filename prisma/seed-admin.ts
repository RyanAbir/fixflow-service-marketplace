import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

function readRequiredEnv(name: "ADMIN_SUPABASE_AUTH_ID" | "ADMIN_EMAIL") {
  return process.env[name]?.trim() ?? "";
}

function readOptionalEnv(name: "ADMIN_NAME" | "ADMIN_PHONE") {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

async function main() {
  const supabaseAuthId = readRequiredEnv("ADMIN_SUPABASE_AUTH_ID");
  const email = readRequiredEnv("ADMIN_EMAIL");
  const name = readOptionalEnv("ADMIN_NAME");
  const phone = readOptionalEnv("ADMIN_PHONE");

  if (!supabaseAuthId || !email) {
    console.log(
      "Skipping admin bootstrap. Create the admin in Supabase Auth first, then set ADMIN_SUPABASE_AUTH_ID and ADMIN_EMAIL.",
    );
    return;
  }

  const user = await prisma.user.upsert({
    where: { supabaseAuthId },
    update: {
      email,
      role: UserRole.ADMIN,
      name,
      phone,
    },
    create: {
      supabaseAuthId,
      email,
      role: UserRole.ADMIN,
      name,
      phone,
    },
  });

  console.log("Admin bootstrap complete.", {
    userId: user.id,
    email: user.email,
    role: user.role,
  });
}

main()
  .catch((error) => {
    console.error("Admin bootstrap failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
