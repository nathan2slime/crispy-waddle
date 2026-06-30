import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  CreateTaskPayload,
  ListTasksParams,
  Task,
  TaskListResponse,
  UpdateTaskPayload,
} from "@/features/tasks/types";
import { axiosBaseQuery } from "@/lib/api/base-api";

/** RTK Query API slice for authenticated task requests. */
export const tasksApi = createApi({
  reducerPath: "tasksApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Tasks"],
  endpoints: (builder) => ({
    listTasks: builder.query<TaskListResponse, ListTasksParams>({
      query: (params) => ({ url: "/tasks", method: "GET", params }),
      providesTags: ["Tasks"],
    }),
    createTask: builder.mutation<Task, CreateTaskPayload>({
      query: (data) => ({ url: "/tasks", method: "POST", data }),
      invalidatesTags: ["Tasks"],
    }),
    updateTask: builder.mutation<Task, UpdateTaskPayload>({
      query: ({ id, ...data }) => ({ url: `/tasks/${id}`, method: "PATCH", data }),
      invalidatesTags: ["Tasks"],
    }),
    deleteTask: builder.mutation<void, string>({
      query: (id) => ({ url: `/tasks/${id}`, method: "DELETE" }),
      invalidatesTags: ["Tasks"],
    }),
  }),
});

/** Generated React hooks used by task planning screens. */
export const {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useListTasksQuery,
  useUpdateTaskMutation,
} = tasksApi;
