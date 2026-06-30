import { useMemo, useState } from "react";
import { useI18n } from "@/features/i18n/use-i18n";
import { formatDateKey, getWeekDates, getWeekRange } from "@/features/tasks/hooks/calendar-utils";

/** Manages visible week, selected day, and derived weekly query range. */
export const useCalendarWeek = () => {
  const { language } = useI18n();
  const todayKey = formatDateKey(new Date());
  const [visibleWeek, setVisibleWeek] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const { start, end } = useMemo(() => getWeekRange(visibleWeek), [visibleWeek]);
  const weekDates = useMemo(() => getWeekDates(visibleWeek), [visibleWeek]);
  const taskQueryParams = useMemo(
    () => ({ startDate: formatDateKey(start), endDate: formatDateKey(end) }),
    [start, end],
  );
  const monthLabel = visibleWeek.toLocaleDateString(language, {
    month: "long",
    year: "numeric",
  });

  const moveWeek = (direction: -1 | 1) => {
    setVisibleWeek((currentWeek) => {
      const nextWeek = new Date(currentWeek);
      nextWeek.setDate(currentWeek.getDate() + direction * 7);

      setSelectedDate(formatDateKey(nextWeek));

      return nextWeek;
    });
  };

  const goToToday = () => {
    const today = new Date();

    setVisibleWeek(today);
    setSelectedDate(formatDateKey(today));
  };

  return {
    goToToday,
    moveWeek,
    selectedDate,
    setSelectedDate,
    taskQueryParams,
    todayKey,
    weekDates,
    weekLabel: monthLabel,
  };
};
