import { Settings } from "lucide-react";
import { Button } from "@/components/motion/button";
import type { AuthUser } from "@/features/auth/types";

type ProfileCardProps = {
  onOpenSettings: () => void;
  user: AuthUser;
};

/** Compact user profile summary shown in the calendar header. */
export const ProfileCard = ({ onOpenSettings, user }: ProfileCardProps) => {
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-border bg-white px-3 py-2">
      <div className="grid size-10 place-items-center rounded-2xl bg-accent text-sm font-extrabold text-accent-foreground">
        {user.initials}
      </div>
      <div className="hidden min-w-0 sm:block">
        <p className="truncate text-sm font-extrabold">{user.name}</p>
        <p className="truncate text-xs text-text-muted">{user.email}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="size-10 rounded-2xl bg-background hover:bg-muted-soft"
        onClick={onOpenSettings}
        aria-label="Open settings"
      >
        <Settings className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
};
