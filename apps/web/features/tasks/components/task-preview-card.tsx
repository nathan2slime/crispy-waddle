import { CheckCircle2, Circle } from "lucide-react";
import type { Task } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

const DEFAULT_TASK_COLOR = "#F8E7D2";

type TaskPreviewCardProps = {
  onTaskClick: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  task: Task;
};

/** Compact task card used in weekly calendar slots. */
export const TaskPreviewCard = ({ onTaskClick, onToggleComplete, task }: TaskPreviewCardProps) => {
  const isCompleted = task.status === "completed";
  const StatusIcon = isCompleted ? CheckCircle2 : Circle;
  const taskColor = task.color || DEFAULT_TASK_COLOR;

  return (
    <div
      className={cn(
        "flex w-full gap-2 rounded-2xl items-start border border-border p-3 text-xs font-bold text-text-muted transition hover:border-primary hover:text-primary",
        isCompleted && "opacity-55",
      )}
      style={{ background: taskColor }}
    >
      <button
        className="shrink-0 text-text-soft transition hover:text-primary"
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggleComplete(task);
        }}
        aria-label={isCompleted ? "Mark task as pending" : "Mark task as completed"}
      >
        <StatusIcon className="size-4" aria-hidden="true" />
      </button>
      <button
        className={cn(
          "min-w-0 flex-1 truncate text-ellipsis text-left",
          isCompleted && "line-through",
        )}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onTaskClick(task);
        }}
      >
        {task.title}
      </button>
    </div>
  );
};
