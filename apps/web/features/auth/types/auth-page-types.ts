import type { ComponentType, InputHTMLAttributes } from "react";
import type {
  FieldError,
  FieldErrors,
  SubmitHandler,
  UseFormHandleSubmit,
  UseFormRegister,
} from "react-hook-form";
import type { ButtonState } from "@/components/motion/button/types";
import type { AuthFlowLabels, AuthFormValues, AuthMode } from "./auth-flow-types";

export type AuthFieldName = "name" | "email" | "password";

/** Props for a React Hook Form connected input row. */
export type AuthFieldProps = {
  autoComplete: InputHTMLAttributes<HTMLInputElement>["autoComplete"];
  error?: FieldError;
  label: string;
  name: AuthFieldName;
  placeholder: string;
  registerField: UseFormRegister<AuthFormValues>;
  type: InputHTMLAttributes<HTMLInputElement>["type"];
};

/** Props for the login/register form. */
export type AuthFormProps = {
  errors: FieldErrors<AuthFormValues>;
  handleFormSubmit: UseFormHandleSubmit<AuthFormValues>;
  isSubmitting: boolean;
  labels: AuthFlowLabels;
  mode: AuthMode;
  registerField: UseFormRegister<AuthFormValues>;
  submitAuthForm: SubmitHandler<AuthFormValues>;
  submitButtonState: ButtonState;
};

/** Props for the feature cards shown in the hero column. */
export type FeaturePillProps = {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
};

/** Props for an authenticated-user profile summary. */
export type SessionCardProps = {
  email: string;
  initials: string;
  isLoggingOut: boolean;
  name: string;
  onLogout: () => void;
};
