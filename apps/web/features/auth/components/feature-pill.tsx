import type { FeaturePillProps } from "@/features/auth/types";

/** Compact feature card displayed in the login hero. */
export const FeaturePill = ({ icon: Icon, label, value }: FeaturePillProps) => {
  return (
    <div className="rounded-3xl border border-border bg-secondary-soft p-4 backdrop-blur">
      <div className="mb-4 grid size-10 place-items-center rounded-2xl bg-foreground text-text-inverted">
        <Icon className="size-5" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{label}</p>
      <p className="mt-1 text-sm font-semibold text-text-muted">{value}</p>
    </div>
  );
};
