import { useEffect, useRef } from "react";
import { useI18n } from "@/features/i18n/use-i18n";
import { CalendarTaskPreviewList } from "@/features/tasks/components/calendar-task-preview-list";
import { TASK_TITLE_MAX_LENGTH } from "@/features/tasks/task-constraints";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

type CalendarDayCellProps = {
  date: Date;
  dateKey: string;
  draftTitle: string;
  isCreating: boolean;
  isCreatingTask: boolean;
  isToday: boolean;
  onBeginCreate: (date: string) => void;
  onCancelCreate: () => void;
  onSelectDate: (date: string) => void;
  onSubmitCreate: (date: string) => void;
  onTaskClick: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  setDraftTitle: (title: string) => void;
  tasks: Task[];
};

/** Weekly calendar day column that contains task cards. */
export const CalendarDayCell = ({
  date,
  dateKey,
  draftTitle,
  isCreating,
  isCreatingTask,
  isToday,
  onBeginCreate,
  onCancelCreate,
  onSelectDate,
  onSubmitCreate,
  onTaskClick,
  onToggleComplete,
  setDraftTitle,
  tasks,
}: CalendarDayCellProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { language, t } = useI18n();

  useEffect(() => {
    if (isCreating) {
      inputRef.current?.focus();
    }
  }, [isCreating]);

  const handleStartCreate = () => {
    onSelectDate(dateKey);
    onBeginCreate(dateKey);
  };

  return (
    <section className="relative flex h-full min-h-[26rem] w-full cursor-text flex-col overflow-hidden rounded-3xl border border-border bg-background/10 p-3 text-left font-semibold text-foreground backdrop-blur-[2px] transition">
      <div className="relative z-10 flex items-start justify-between gap-3">
        <button
          type="button"
          className={cn(
            "grid size-10 place-items-center rounded-full text-sm font-extrabold",
            isToday && "bg-accent text-accent-foreground",
          )}
          onClick={(event) => {
            event.stopPropagation();
            handleStartCreate();
          }}
        >
          {date.getDate()}
        </button>
        <div className="text-right">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-text-muted">
            {date.toLocaleDateString(language, { weekday: "short" })}
          </p>
          <p className="text-xs font-semibold text-text-soft">
            {date.toLocaleDateString(language, { month: "short", day: "numeric" })}
          </p>
        </div>
      </div>

      {isCreating ? (
        <form
          className="relative z-10 mt-3 w-full"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmitCreate(dateKey);
          }}
        >
          <input
            ref={inputRef}
            className="w-full rounded-2xl border border-border bg-white/80 p-3 text-xs font-bold text-foreground outline-none transition placeholder:text-text-soft focus:border-primary"
            disabled={isCreatingTask}
            maxLength={TASK_TITLE_MAX_LENGTH}
            value={draftTitle}
            onBlur={() => {
              if (draftTitle.trim()) {
                onSubmitCreate(dateKey);
              } else {
                onCancelCreate();
              }
            }}
            onChange={(event) => setDraftTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                onCancelCreate();
              }
            }}
          />
        </form>
      ) : null}

      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto">
        <CalendarTaskPreviewList
          onTaskClick={onTaskClick}
          onToggleComplete={onToggleComplete}
          tasks={tasks}
        />
        <button
          className="mt-2 min-h-16 w-full flex-1 rounded-2xl text-left text-xs font-bold text-text-soft"
          type="button"
          onClick={handleStartCreate}
          aria-label={`${t("createTaskOn")} ${dateKey}`}
        />
      </div>
    </section>
  );
};
