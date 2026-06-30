"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, CalendarPlus, Copy, Inbox, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button, StatefulButton } from "@/components/motion/button";
import { Input } from "@/components/motion/input";
import { OverflowActions } from "@/components/motion/overflow-actions";
import { useI18n } from "@/features/i18n/use-i18n";
import { formatDateKey } from "@/features/tasks/hooks/calendar-utils";
import { TASK_TITLE_MAX_LENGTH } from "@/features/tasks/task-constraints";
import type { Task, UpdateTaskPayload } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

const TASK_COLOR_OPTIONS = [
  { label: "Sand", value: "#F8E7D2" },
  { label: "Mint", value: "#DFF7E8" },
  { label: "Sky", value: "#DDEEFF" },
  { label: "Lilac", value: "#EDE2FF" },
  { label: "Rose", value: "#FFE1EA" },
  { label: "Lemon", value: "#FFF2B8" },
];

const DEFAULT_TASK_COLOR = TASK_COLOR_OPTIONS[0]?.value ?? "#F8E7D2";

const createTaskEditSchema = (t: ReturnType<typeof useI18n>["t"]) =>
  z.object({
    title: z
      .string()
      .trim()
      .min(1, t("titleIsRequired"))
      .max(TASK_TITLE_MAX_LENGTH, t("titleTooLong")),
    description: z.string().trim().max(5000, t("descriptionTooLong")).optional(),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, t("pickValidTaskColor")),
  });

type TaskEditFormValues = z.infer<ReturnType<typeof createTaskEditSchema>>;

type TaskEditModalProps = {
  isDeleting: boolean;
  isSaving: boolean;
  onClose: () => void;
  onDelete: (task: Task) => void;
  onDuplicate: (task: Task) => void;
  onSave: (payload: UpdateTaskPayload) => void;
  task: Task | null;
};

/** Bottom sheet used to edit an existing task from the calendar. */
export const TaskEditModal = ({
  isDeleting,
  isSaving,
  onClose,
  onDelete,
  onDuplicate,
  onSave,
  task,
}: TaskEditModalProps) => {
  const { t } = useI18n();
  const {
    control,
    formState: { errors },
    getValues,
    handleSubmit,
    register,
    reset,
  } = useForm<TaskEditFormValues>({
    defaultValues: {
      title: "",
      description: "",
      color: DEFAULT_TASK_COLOR,
    },
    resolver: zodResolver(createTaskEditSchema(t)),
  });

  useEffect(() => {
    if (!task) {
      return;
    }

    reset({
      title: task.title,
      description: task.description ?? "",
      color: task.color || DEFAULT_TASK_COLOR,
    });
  }, [reset, task]);

  if (!task) {
    return null;
  }

  const submitEditForm: SubmitHandler<TaskEditFormValues> = (values) => {
    onSave({
      id: task.id,
      title: values.title,
      description: values.description || undefined,
      scheduledDate: task.scheduledDate ?? undefined,
      color: values.color,
    });
  };

  const moveTask = (scheduledDate?: string) => {
    const values = getValues();

    onSave({
      id: task.id,
      title: values.title,
      description: values.description || undefined,
      scheduledDate,
      color: values.color,
    });
  };

  const moveToTomorrow = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    moveTask(formatDateKey(tomorrow));
  };

  const moveToNextWeek = () => {
    const baseDate = task.scheduledDate ? new Date(`${task.scheduledDate}T00:00:00`) : new Date();
    baseDate.setDate(baseDate.getDate() + 7);
    moveTask(formatDateKey(baseDate));
  };

  const duplicateTask = () => {
    const values = getValues();

    onDuplicate({
      ...task,
      title: values.title,
      description: values.description || null,
      color: values.color,
    });
  };

  const deleteTask = () => {
    if (window.confirm(t("deleteTaskConfirmation"))) {
      onDelete(task);
    }
  };

  return (
    <BottomSheet
      open={Boolean(task)}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      snapPoints={["auto"]}
      defaultSnap={0}
    >
      <form className="mt-3 grid gap-4" onSubmit={handleSubmit(submitEditForm)} noValidate>
        <div className="flex items-center justify-end gap-2">
          <OverflowActions
            primaryActions={[
              {
                id: "tomorrow",
                label: t("tomorrow"),
                icon: <CalendarClock aria-hidden="true" />,
                onClick: moveToTomorrow,
              },
              {
                id: "next-week",
                label: t("nextWeek"),
                icon: <CalendarPlus aria-hidden="true" />,
                onClick: moveToNextWeek,
              },
            ]}
            overflowActions={[
              {
                id: "someday",
                label: t("someday"),
                icon: <Inbox aria-hidden="true" />,
                onClick: () => moveTask(),
              },
              {
                id: "duplicate",
                label: t("duplicate"),
                icon: <Copy aria-hidden="true" />,
                onClick: duplicateTask,
              },
            ]}
            collapseOnAction={true}
            size="sm"
            openLabel={t("openTaskActions")}
            closeLabel={t("closeTaskActions")}
            className="shrink-0 justify-self-end"
          />

          <Button
            variant="ghost"
            size="icon"
            className="text-danger hover:bg-danger-soft hover:text-danger"
            type="button"
            disabled={isDeleting}
            onClick={deleteTask}
            aria-label={t("deleteTask")}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <Controller
          control={control}
          name="title"
          render={({ field }) => (
            <Input
              label={t("title")}
              value={field.value ?? ""}
              onChange={field.onChange}
              maxLength={TASK_TITLE_MAX_LENGTH}
              error={errors.title?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="color"
          render={({ field }) => (
            <div className="grid gap-2 text-sm font-bold">
              {t("color")}
              <div className="flex flex-wrap gap-2">
                {TASK_COLOR_OPTIONS.map((color) => {
                  const isSelected = field.value === color.value;

                  return (
                    <button
                      className={cn(
                        "size-9 rounded-full border border-border transition focus:outline-none focus:ring-4 focus:ring-primary-soft",
                        isSelected && "border-primary ring-4 ring-primary-soft",
                      )}
                      key={color.value}
                      type="button"
                      style={{ backgroundColor: color.value }}
                      onClick={() => field.onChange(color.value)}
                      aria-label={`Select ${color.label} task color`}
                      aria-pressed={isSelected}
                    />
                  );
                })}
              </div>
              {errors.color ? (
                <span className="text-xs font-bold text-danger">{errors.color.message}</span>
              ) : null}
            </div>
          )}
        />
        <label className="grid gap-2 text-sm font-bold">
          {t("description")}
          <textarea
            className="min-h-28 resize-none rounded-2xl border border-input-border bg-white px-4 py-3 text-sm font-semibold text-foreground outline-none transition placeholder:text-text-soft focus:border-primary focus:ring-4 focus:ring-primary-soft"
            {...register("description")}
          />
          {errors.description ? (
            <span className="text-xs font-bold text-danger">{errors.description.message}</span>
          ) : null}
        </label>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" className="rounded-2xl" type="button" onClick={onClose}>
            {t("cancel")}
          </Button>
          <StatefulButton
            className="rounded-2xl bg-primary px-5 text-sm font-extrabold text-primary-foreground hover:bg-primary-hover"
            type="submit"
            state={isSaving ? "loading" : "idle"}
            loadingText={t("saving")}
            disabled={isSaving}
          >
            {t("saveChanges")}
          </StatefulButton>
        </div>
      </form>
    </BottomSheet>
  );
};
