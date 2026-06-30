import { useMemo, useState } from "react";
import { useI18n } from "@/features/i18n/use-i18n";
import { groupTasksByDate, SOMEDAY_DATE_KEY } from "@/features/tasks/hooks/calendar-utils";
import { TASK_TITLE_MAX_LENGTH } from "@/features/tasks/task-constraints";
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useListTasksQuery,
  useUpdateTaskMutation,
} from "@/features/tasks/tasks-api";
import type { Task, UpdateTaskPayload } from "@/features/tasks/types";
import { useToast } from "@/features/toast/use-toast";

type UseTaskPlanningOptions = {
  selectedDate: string;
  shouldSkipTasks: boolean;
  taskQueryParams: {
    startDate: string;
    endDate: string;
  };
};

/** Coordinates task fetching, inline creation, grouping, and edit feedback. */
export const useTaskPlanning = ({
  selectedDate,
  shouldSkipTasks,
  taskQueryParams,
}: UseTaskPlanningOptions) => {
  const { showToast } = useToast();
  const { t } = useI18n();
  const [creatingDate, setCreatingDate] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const { data: tasksData, isFetching: isFetchingTasks } = useListTasksQuery(taskQueryParams, {
    skip: shouldSkipTasks,
  });
  const [createTask, { isLoading: isCreatingTask }] = useCreateTaskMutation();
  const [deleteTaskMutation, { isLoading: isDeletingTask }] = useDeleteTaskMutation();
  const [updateTask, { isLoading: isUpdatingTask }] = useUpdateTaskMutation();
  const tasks = tasksData?.items ?? [];
  const tasksByDate = useMemo(() => groupTasksByDate(tasks), [tasks]);
  const somedayTasks = tasks.filter((task) => !task.scheduledDate);
  const selectedTasks = tasksByDate[selectedDate] ?? [];

  const beginInlineCreate = (date: string) => {
    setCreatingDate(date);
    setDraftTitle("");
  };

  const updateDraftTitle = (title: string) => {
    setDraftTitle(title.slice(0, TASK_TITLE_MAX_LENGTH));
  };

  const cancelInlineCreate = () => {
    setCreatingDate(null);
    setDraftTitle("");
  };

  const submitInlineTask = async (scheduledDate: string) => {
    const title = draftTitle.trim();
    const isSomedayTask = scheduledDate === SOMEDAY_DATE_KEY;

    if (!title) {
      cancelInlineCreate();

      return;
    }

    await createTask({
      title,
      scheduledDate: isSomedayTask ? undefined : scheduledDate,
    }).unwrap();
    cancelInlineCreate();
    showToast({
      status: "success",
      title: t("taskCreated"),
      description: isSomedayTask ? t("taskCreatedSomeday") : t("taskCreatedOnDay"),
    });
  };

  const saveTaskDetails = async (payload: UpdateTaskPayload) => {
    await updateTask(payload).unwrap();
    setEditingTask(null);
    showToast({
      status: "success",
      title: t("taskUpdated"),
      description: t("taskUpdatedDescription"),
    });
  };

  const duplicateTask = async (task: Task) => {
    await createTask({
      title: task.title,
      description: task.description ?? undefined,
      scheduledDate: task.scheduledDate ?? undefined,
      color: task.color,
    }).unwrap();
    setEditingTask(null);
    showToast({
      status: "success",
      title: t("taskDuplicated"),
      description: t("taskDuplicatedDescription"),
    });
  };

  const deleteTask = async (task: Task) => {
    await deleteTaskMutation(task.id).unwrap();
    setEditingTask(null);
    showToast({
      status: "success",
      title: t("taskDeleted"),
      description: t("taskDeletedDescription"),
    });
  };

  const toggleTaskCompletion = async (task: Task) => {
    const nextStatus = task.status === "completed" ? "pending" : "completed";

    await updateTask({
      id: task.id,
      title: task.title,
      description: task.description ?? undefined,
      scheduledDate: task.scheduledDate ?? undefined,
      color: task.color,
      status: nextStatus,
    }).unwrap();
  };

  return {
    beginInlineCreate,
    cancelInlineCreate,
    creatingDate,
    draftTitle,
    editingTask,
    deleteTask,
    duplicateTask,
    isCreatingTask,
    isDeletingTask,
    isFetchingTasks,
    isUpdatingTask,
    saveTaskDetails,
    selectedTasks,
    setDraftTitle: updateDraftTitle,
    setEditingTask,
    somedayTasks,
    submitInlineTask,
    tasksByDate,
    toggleTaskCompletion,
  };
};
