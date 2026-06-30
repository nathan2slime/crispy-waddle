import { TaskPreviewCard } from "@/features/tasks/components/task-preview-card";
import type { Task } from "@/features/tasks/types";

type CalendarTaskPreviewListProps = {
  onTaskClick: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  tasks: Task[];
};

/** Task cards shown inside a weekly day column. */
export const CalendarTaskPreviewList = ({
  onTaskClick,
  onToggleComplete,
  tasks,
}: CalendarTaskPreviewListProps) => {
  return (
    <span className="relative z-10 mt-3 grid w-full gap-2">
      {tasks.map((task) => (
        <TaskPreviewCard
          key={task.id}
          onTaskClick={onTaskClick}
          onToggleComplete={onToggleComplete}
          task={task}
        />
      ))}
    </span>
  );
};
