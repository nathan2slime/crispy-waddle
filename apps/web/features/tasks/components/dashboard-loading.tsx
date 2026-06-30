import { MorphingInfinity } from "@/components/loading-ui/morphing-infinity";

/** Full-page loading state used while the session is being resolved. */
export const DashboardLoading = () => {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-5 text-foreground">
      <MorphingInfinity className="size-24" />
    </main>
  );
};
