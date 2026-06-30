import type { Task } from "@/features/tasks/types";

export const SOMEDAY_DATE_KEY = "someday";

const padDatePart = (value: number) => String(value).padStart(2, "0");

/** Converts a Date to a local YYYY-MM-DD key. */
export const formatDateKey = (date: Date) => {
  return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;
};

/** Returns the Monday and Sunday for the week that contains the provided date. */
export const getWeekRange = (date: Date) => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const mondayOffset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - mondayOffset);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return { start, end };
};

/** Builds the seven dates shown in the weekly calendar view. */
export const getWeekDates = (date: Date) => {
  const { start } = getWeekRange(date);

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);

    return day;
  });
};

/** Groups dated tasks by their calendar date key. */
export const groupTasksByDate = (tasks: Task[]) => {
  return tasks.reduce<Record<string, Task[]>>((groups, task) => {
    if (!task.scheduledDate) {
      return groups;
    }

    groups[task.scheduledDate] = [...(groups[task.scheduledDate] ?? []), task];

    return groups;
  }, {});
};
