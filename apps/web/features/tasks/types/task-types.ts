/** Task returned by the Mikanote API.
 *
 * @property id - Unique task identifier.
 * @property title - Required task title.
 * @property description - Optional task notes.
 * @property scheduledDate - ISO date linked to the calendar, or null for Someday.
 * @property status - Current task status.
 * @property priority - Current task priority.
 * @property color - Hex color used to tint the task card.
 * @property isArchived - Whether the task is archived.
 * @property createdAt - Creation timestamp.
 * @property updatedAt - Last update timestamp.
 */
export type Task = {
  id: string;
  title: string;
  description: string | null;
  scheduledDate: string | null;
  status: "pending" | "in_progress" | "completed" | "canceled" | string;
  priority: "low" | "medium" | "high" | "urgent" | string;
  color: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

/** API response for task list requests.
 *
 * @property items - Tasks owned by the authenticated user.
 */
export type TaskListResponse = {
  items: Task[];
};

/** Query string accepted when listing tasks.
 *
 * @property startDate - Inclusive ISO start date.
 * @property endDate - Inclusive ISO end date.
 */
export type ListTasksParams = {
  startDate: string;
  endDate: string;
};

/** Payload used to create a task.
 *
 * @property title - Required task title.
 * @property description - Optional task notes.
 * @property scheduledDate - Optional ISO calendar date; omitted for Someday tasks.
 * @property color - Optional task card hex color.
 */
export type CreateTaskPayload = {
  title: string;
  description?: string;
  scheduledDate?: string;
  color?: string;
};

/** Payload used to edit an existing task.
 *
 * @property id - Task identifier to update.
 * @property title - Required task title.
 * @property description - Optional task notes.
 * @property scheduledDate - Optional ISO calendar date; omitted for Someday tasks.
 * @property status - Optional task status update.
 */
export type UpdateTaskPayload = CreateTaskPayload & {
  id: string;
  status?: Task["status"];
};
