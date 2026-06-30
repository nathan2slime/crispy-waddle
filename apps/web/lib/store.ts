import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "@/features/auth/auth-api";
import { tasksApi } from "@/features/tasks/tasks-api";

/** Redux store configured with RTK Query API slices. */
export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [tasksApi.reducerPath]: tasksApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware, tasksApi.middleware),
});

/** Root Redux state inferred from the configured store. */
export type RootState = ReturnType<typeof store.getState>;

/** Dispatch function inferred from the configured store. */
export type AppDispatch = typeof store.dispatch;
