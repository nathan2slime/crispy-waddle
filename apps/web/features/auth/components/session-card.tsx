import { Button } from "@/components/motion/button";
import type { SessionCardProps } from "@/features/auth/types";
import { useI18n } from "@/features/i18n/use-i18n";

/** Profile summary shown when the current user already has an active session. */
export const SessionCard = ({
  email,
  initials,
  isLoggingOut,
  name,
  onLogout,
}: SessionCardProps) => {
  const { t } = useI18n();

  return (
    <section
      className="grid min-h-[440px] place-items-center gap-6 rounded-3xl border border-border bg-secondary-soft p-7 text-center"
      aria-labelledby="profile-title"
    >
      <div
        className="grid size-24 place-items-center rounded-3xl bg-gradient-to-br from-gradient-from via-gradient-via to-gradient-to text-3xl font-extrabold tracking-[-0.04em] text-foreground"
        aria-hidden="true"
      >
        {initials}
      </div>
      <div className="grid gap-2">
        <p className="text-xs font-bold uppercase leading-none tracking-[0.18em] text-primary">
          {t("signedIn")}
        </p>
        <h2 id="profile-title" className="text-3xl font-semibold tracking-[-0.04em]">
          {name}
        </h2>
        <p className="text-text-muted">{email}</p>
      </div>
      <Button
        variant="outline"
        size="lg"
        className="border-border bg-background px-8 font-bold text-foreground hover:border-primary hover:bg-primary-soft hover:text-primary"
        type="button"
        onClick={onLogout}
        disabled={isLoggingOut}
        aria-busy={isLoggingOut || undefined}
      >
        {isLoggingOut ? t("signingOut") : t("signOut")}
      </Button>
    </section>
  );
};
