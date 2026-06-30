import Link from "next/link";
import { useI18n } from "@/features/i18n/use-i18n";

/** Signed-out landing prompt for the protected dashboard route. */
export const SignInPrompt = () => {
  const { t } = useI18n();

  return (
    <main className="grid min-h-svh place-items-center bg-background px-5 text-foreground">
      <section className="w-full max-w-[520px] rounded-3xl border border-border bg-white p-8">
        <div className="flex flex-wrap gap-3">
          <Link
            className="rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground transition hover:bg-primary-hover"
            href="/auth/login"
          >
            {t("signIn")}
          </Link>
          <Link
            className="rounded-2xl bg-accent px-5 py-3 text-sm font-extrabold text-accent-foreground transition hover:bg-accent-hover"
            href="/auth/register"
          >
            {t("createAccount")}
          </Link>
        </div>
      </section>
    </main>
  );
};
