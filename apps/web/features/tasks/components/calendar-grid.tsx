import { CalendarDayCell } from "@/features/tasks/components/calendar-day-cell";
import { formatDateKey } from "@/features/tasks/hooks/calendar-utils";
import type { Task } from "@/features/tasks/types";

type CalendarGridProps = {
  beginInlineCreate: (date: string) => void;
  cancelInlineCreate: () => void;
  creatingDate: string | null;
  draftTitle: string;
  isCreatingTask: boolean;
  onTaskClick: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  setDraftTitle: (title: string) => void;
  setSelectedDate: (date: string) => void;
  submitInlineTask: (date: string) => void;
  tasksByDate: Record<string, Task[]>;
  todayKey: string;
  weekDates: Date[];
};

/** Renders the weekly task columns by day. */
export const CalendarGrid = ({
  beginInlineCreate,
  cancelInlineCreate,
  creatingDate,
  draftTitle,
  isCreatingTask,
  onTaskClick,
  onToggleComplete,
  setDraftTitle,
  setSelectedDate,
  submitInlineTask,
  tasksByDate,
  todayKey,
  weekDates,
}: CalendarGridProps) => {
  return (
    <div className="mt-4 overflow-x-auto pb-2">
      <div className="grid min-w-[84rem] grid-cols-7 gap-3 lg:min-w-0">
        {weekDates.map((date) => {
          const dateKey = formatDateKey(date);

          return (
            <CalendarDayCell
              date={date}
              dateKey={dateKey}
              draftTitle={draftTitle}
              isCreating={creatingDate === dateKey}
              isCreatingTask={isCreatingTask}
              isToday={dateKey === todayKey}
              key={dateKey}
              onBeginCreate={beginInlineCreate}
              onCancelCreate={cancelInlineCreate}
              onSelectDate={setSelectedDate}
              onSubmitCreate={submitInlineTask}
              onTaskClick={onTaskClick}
              onToggleComplete={onToggleComplete}
              setDraftTitle={setDraftTitle}
              tasks={tasksByDate[dateKey] ?? []}
            />
          );
        })}
      </div>
    </div>
  );
};
