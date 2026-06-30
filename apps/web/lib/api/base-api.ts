import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import { dictionaries } from "@/features/i18n/dictionaries";
import { getCurrentLanguage } from "@/features/i18n/language-store";
import { showGlobalToast } from "@/features/toast/toast-bus";
import { getApiErrorMessage } from "@/lib/api/api-errors";

type ApiAxiosRequestConfig = AxiosRequestConfig & {
  errorToastTitle?: string;
  skipErrorToast?: boolean;
  skipUnauthorizedToast?: boolean;
};

/** Axios client shared by RTK Query endpoints. */
export const baseApi = axios.create({
  baseURL: "/api/v1",
  timeout: 15_000,
  withCredentials: true,
  headers: {
    "content-type": "application/json",
  },
});

baseApi.interceptors.request.use((config) => {
  config.headers.set("Accept-Language", getCurrentLanguage());

  return config;
});

baseApi.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const config = error.config as ApiAxiosRequestConfig | undefined;
    const shouldSkipToast =
      config?.skipErrorToast || (config?.skipUnauthorizedToast && error.response?.status === 401);

    if (!shouldSkipToast) {
      const language = getCurrentLanguage();

      showGlobalToast({
        status: "error",
        title: config?.errorToastTitle ?? dictionaries[language].requestFailed,
        description: getApiErrorMessage(error),
      });
    }

    return Promise.reject(error);
  },
);

/**
 * Request options accepted by the Axios RTK Query base query.
 *
 * @property url - API path relative to `/api/v1`.
 * @property method - HTTP method used by the endpoint.
 * @property data - Optional request body sent by mutations.
 * @property params - Optional query string parameters sent by queries.
 */
export type AxiosBaseQueryArgs = {
  url: string;
  method: AxiosRequestConfig["method"];
  data?: unknown;
  errorToastTitle?: string;
  params?: unknown;
  skipErrorToast?: boolean;
  skipUnauthorizedToast?: boolean;
};

/**
 * Error shape returned to RTK Query when Axios rejects a request.
 *
 * @property status - HTTP status code, or `500` when no response was received.
 * @property data - Backend error payload or fallback error message.
 */
export type AxiosBaseQueryError = {
  status: number;
  data: unknown;
};

/**
 * Creates an RTK Query base query powered by the shared Axios instance.
 *
 * @returns RTK Query base query that forwards requests through Axios.
 */
export const axiosBaseQuery = (): BaseQueryFn<AxiosBaseQueryArgs, unknown, AxiosBaseQueryError> => {
  return async ({
    url,
    method,
    data,
    errorToastTitle,
    params,
    skipErrorToast,
    skipUnauthorizedToast,
  }) => {
    try {
      const result = await baseApi({
        url,
        method,
        data,
        errorToastTitle,
        params,
        skipErrorToast,
        skipUnauthorizedToast,
      } as ApiAxiosRequestConfig);

      return { data: result.data };
    } catch (requestError) {
      const error = requestError as AxiosError;

      return {
        error: {
          status: error.response?.status ?? 500,
          data: error.response?.data ?? error.message,
        },
      };
    }
  };
};
