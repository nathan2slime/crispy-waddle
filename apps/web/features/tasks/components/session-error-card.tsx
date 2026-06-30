import { RefreshCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/motion/button";
import { useI18n } from "@/features/i18n/use-i18n";

type SessionErrorCardProps = {
  message: string;
  retrySession: () => void;
};

/** Recoverable session error shown when the calendar cannot confirm auth state. */
export const SessionErrorCard = ({ message, retrySession }: SessionErrorCardProps) => {
  const { t } = useI18n();

  return (
    <main className="grid min-h-svh place-items-center bg-background px-5 text-foreground">
      <section className="w-full max-w-[520px] rounded-3xl border border-border bg-white p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">Mikanote</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.05em]">
          {t("calendarDidNotLoad")}
        </h1>
        <p className="mt-3 text-sm leading-6 text-text-muted">{message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            className="rounded-2xl px-5 py-3 text-sm font-extrabold"
            onClick={retrySession}
            ripple={true}
          >
            <RefreshCcw className="size-4" aria-hidden="true" />
            {t("tryAgain")}
          </Button>
          <Link
            className="rounded-2xl bg-accent px-5 py-3 text-sm font-extrabold text-accent-foreground transition hover:bg-accent-hover"
            href="/auth/login"
          >
            {t("signIn")}
          </Link>
        </div>
      </section>
    </main>
  );
};
