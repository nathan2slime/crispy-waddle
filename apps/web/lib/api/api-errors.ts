import axios from "axios";

type ApiErrorResponse = {
  message: string;
  statusCode: number;
};

const isApiErrorResponse = (value: unknown): value is ApiErrorResponse => {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string" &&
    "statusCode" in value &&
    typeof value.statusCode === "number"
  );
};

/** Checks whether a value is the shared RTK Query request error shape. */
export const isRequestError = (error: unknown): error is { status: number; data?: unknown } => {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  );
};

/** Converts unknown request errors into safe UI copy. */
export const getApiErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    if (isApiErrorResponse(error.response?.data)) {
      return error.response.data.message;
    }

    if (typeof error.response?.data === "string") {
      return error.response.data;
    }

    return error.message;
  }

  if (isRequestError(error)) {
    if (isApiErrorResponse(error.data)) {
      return error.data.message;
    }

    if (typeof error.data === "string") {
      return error.data;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};
