"use client";

import Link from "next/link";
import { AuthForm } from "@/features/auth/components";
import { useAuthFlow } from "@/features/auth/use-auth-flow";

/** Registration route rendered as a single authentication card. */
const RegisterPage = () => {
  const {
    errors,
    handleFormSubmit,
    isSubmitting,
    labels,
    mode,
    registerField,
    submitAuthForm,
    submitButtonState,
  } = useAuthFlow({ initialMode: "register" });

  return (
    <main className="grid min-h-svh place-items-center bg-background px-5 py-8 text-foreground selection:bg-accent selection:text-accent-foreground">
      <section className="grid w-full max-w-[440px] gap-5" aria-label="Registration">
        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase leading-none tracking-[0.18em] text-primary">
              {labels.eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.04em] text-foreground">
              {labels.heading}
            </h1>
          </div>
          <Link
            className="rounded-xl bg-accent px-3 py-1 text-right text-sm font-bold text-accent-foreground transition hover:bg-accent-hover"
            href="/auth/login"
          >
            {labels.alternate}
          </Link>
        </div>

        <AuthForm
          errors={errors}
          handleFormSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
          labels={labels}
          mode={mode}
          registerField={registerField}
          submitAuthForm={submitAuthForm}
          submitButtonState={submitButtonState}
        />
      </section>
    </main>
  );
};

export default RegisterPage;
