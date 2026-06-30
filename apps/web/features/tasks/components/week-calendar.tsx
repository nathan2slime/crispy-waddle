import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/motion/button";
import { useI18n } from "@/features/i18n/use-i18n";
import { CalendarGrid } from "@/features/tasks/components/calendar-grid";
import { SomedayCard } from "@/features/tasks/components/someday-card";
import { SOMEDAY_DATE_KEY } from "@/features/tasks/hooks/calendar-utils";
import type { Task } from "@/features/tasks/types";

type WeekCalendarProps = {
  beginInlineCreate: (date: string) => void;
  cancelInlineCreate: () => void;
  creatingDate: string | null;
  draftTitle: string;
  goToToday: () => void;
  isCreatingTask: boolean;
  moveWeek: (direction: -1 | 1) => void;
  onTaskClick: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  profileSlot: ReactNode;
  setDraftTitle: (title: string) => void;
  setSelectedDate: (date: string) => void;
  somedayTasks: Task[];
  submitInlineTask: (date: string) => void;
  tasksByDate: Record<string, Task[]>;
  todayKey: string;
  weekDates: Date[];
  weekLabel: string;
};

/** Weekly calendar grid organized by day and task cards. */
export const WeekCalendar = ({
  beginInlineCreate,
  cancelInlineCreate,
  creatingDate,
  draftTitle,
  goToToday,
  isCreatingTask,
  moveWeek,
  onTaskClick,
  onToggleComplete,
  profileSlot,
  setDraftTitle,
  setSelectedDate,
  somedayTasks,
  submitInlineTask,
  tasksByDate,
  todayKey,
  weekDates,
  weekLabel,
}: WeekCalendarProps) => {
  const { t } = useI18n();

  return (
    <section className="flex min-h-[calc(100svh-3rem)] flex-col">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="ghost"
          className="h-auto justify-start rounded-2xl px-0 py-1 text-left text-3xl font-extrabold tracking-[-0.05em] text-foreground hover:bg-transparent hover:text-primary sm:text-4xl"
          onClick={goToToday}
          aria-label={t("goToToday")}
        >
          {weekLabel}
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="size-11 rounded-2xl bg-background hover:bg-muted-soft"
            onClick={() => moveWeek(-1)}
            aria-label={t("previousWeek")}
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-11 rounded-2xl bg-background hover:bg-muted-soft"
            onClick={() => moveWeek(1)}
            aria-label={t("nextWeek")}
          >
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
          {profileSlot}
        </div>
      </div>

      <div className="grid gap-5">
        <CalendarGrid
          beginInlineCreate={beginInlineCreate}
          cancelInlineCreate={cancelInlineCreate}
          creatingDate={creatingDate}
          draftTitle={draftTitle}
          isCreatingTask={isCreatingTask}
          onTaskClick={onTaskClick}
          onToggleComplete={onToggleComplete}
          setDraftTitle={setDraftTitle}
          setSelectedDate={setSelectedDate}
          submitInlineTask={submitInlineTask}
          tasksByDate={tasksByDate}
          todayKey={todayKey}
          weekDates={weekDates}
        />
        <SomedayCard
          beginInlineCreate={beginInlineCreate}
          cancelInlineCreate={cancelInlineCreate}
          draftTitle={draftTitle}
          isCreating={creatingDate === SOMEDAY_DATE_KEY}
          isCreatingTask={isCreatingTask}
          onTaskClick={onTaskClick}
          onToggleComplete={onToggleComplete}
          setDraftTitle={setDraftTitle}
          submitInlineTask={submitInlineTask}
          tasks={somedayTasks}
        />
      </div>
    </section>
  );
};
