import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-semibold">Register</h1>
      <p className="mt-2 text-sm text-muted-foreground">Create a customer or provider account.</p>
      <RegisterForm />
    </main>
  );
}
