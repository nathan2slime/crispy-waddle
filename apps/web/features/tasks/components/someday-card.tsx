import { useEffect, useRef } from "react";
import { useI18n } from "@/features/i18n/use-i18n";
import { TaskPreviewCard } from "@/features/tasks/components/task-preview-card";
import { SOMEDAY_DATE_KEY } from "@/features/tasks/hooks/calendar-utils";
import { TASK_TITLE_MAX_LENGTH } from "@/features/tasks/task-constraints";
import type { Task } from "@/features/tasks/types";

const MIN_SOMEDAY_SLOTS = 12;
const SOMEDAY_EMPTY_SLOT_KEYS = [
  "empty-slot-1",
  "empty-slot-2",
  "empty-slot-3",
  "empty-slot-4",
  "empty-slot-5",
  "empty-slot-6",
  "empty-slot-7",
  "empty-slot-8",
  "empty-slot-9",
  "empty-slot-10",
  "empty-slot-11",
  "empty-slot-12",
];

type SomedayCardProps = {
  beginInlineCreate: (date: string) => void;
  cancelInlineCreate: () => void;
  draftTitle: string;
  isCreating: boolean;
  isCreatingTask: boolean;
  onTaskClick: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  setDraftTitle: (title: string) => void;
  submitInlineTask: (date: string) => void;
  tasks: Task[];
};

/** Lists tasks intentionally created without a calendar date. */
export const SomedayCard = ({
  beginInlineCreate,
  cancelInlineCreate,
  draftTitle,
  isCreating,
  isCreatingTask,
  onTaskClick,
  onToggleComplete,
  setDraftTitle,
  submitInlineTask,
  tasks,
}: SomedayCardProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useI18n();
  const filledSlotCount = tasks.length + (isCreating ? 1 : 0);
  const emptySlotCount = Math.max(MIN_SOMEDAY_SLOTS - filledSlotCount, 1);

  useEffect(() => {
    if (isCreating) {
      inputRef.current?.focus();
    }
  }, [isCreating]);

  const handleStartCreate = () => {
    beginInlineCreate(SOMEDAY_DATE_KEY);
  };

  return (
    <section className="relative min-h-40 overflow-hidden rounded-3xl border border-border bg-background/10 p-3 text-left font-semibold backdrop-blur-[2px] transition">
      <button
        className="absolute inset-0 z-0 cursor-text rounded-3xl"
        type="button"
        onClick={handleStartCreate}
        aria-label={t("createSomedayTask")}
      />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-text-muted">
            {t("someday")}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {tasks.map((task) => (
          <TaskPreviewCard
            key={task.id}
            onTaskClick={onTaskClick}
            onToggleComplete={onToggleComplete}
            task={task}
          />
        ))}

        {isCreating ? (
          <form
            className="w-full min-w-40"
            onSubmit={(event) => {
              event.preventDefault();
              submitInlineTask(SOMEDAY_DATE_KEY);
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
                  submitInlineTask(SOMEDAY_DATE_KEY);
                } else {
                  cancelInlineCreate();
                }
              }}
              onChange={(event) => setDraftTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  cancelInlineCreate();
                }
              }}
            />
          </form>
        ) : null}

        {SOMEDAY_EMPTY_SLOT_KEYS.slice(0, emptySlotCount).map((slotKey) => (
          <button
            className="min-h-11 rounded-2xl opacity-0"
            key={slotKey}
            type="button"
            onClick={handleStartCreate}
            aria-label={t("createSomedayTask")}
          />
        ))}
      </div>
    </section>
  );
};
