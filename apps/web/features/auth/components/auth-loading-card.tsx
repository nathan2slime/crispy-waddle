import { MorphingInfinity } from "@/components/loading-ui/morphing-infinity";

/** Loading state displayed while the API checks the current session. */
export const AuthLoadingCard = () => {
  return (
    <div className="grid min-h-[520px] place-items-center rounded-3xl border border-border bg-secondary-soft p-7 text-center">
      <MorphingInfinity className="size-12 text-primary" aria-hidden="true" />
    </div>
  );
};
