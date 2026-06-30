import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  AuthResponse,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
} from "@/features/auth/types";
import { axiosBaseQuery } from "@/lib/api/base-api";

/** RTK Query API slice for Mikanote authentication requests. */
export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["CurrentUser"],
  endpoints: (builder) => ({
    getCurrentUser: builder.query<AuthResponse, void>({
      query: () => ({ url: "/auth/me", method: "GET", skipUnauthorizedToast: true }),
      providesTags: ["CurrentUser"],
    }),
    login: builder.mutation<AuthResponse, LoginPayload>({
      query: (data) => ({ url: "/auth/login", method: "POST", data }),
      invalidatesTags: ["CurrentUser"],
    }),
    register: builder.mutation<AuthResponse, RegisterPayload>({
      query: (data) => ({ url: "/auth/register", method: "POST", data }),
      invalidatesTags: ["CurrentUser"],
    }),
    logout: builder.mutation<MessageResponse, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
      invalidatesTags: ["CurrentUser"],
    }),
  }),
});

/** Generated React hooks used by pages to call authentication endpoints. */
export const { useGetCurrentUserQuery, useLoginMutation, useLogoutMutation, useRegisterMutation } =
  authApi;
