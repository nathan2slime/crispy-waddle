"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { type SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import {
  useGetCurrentUserQuery,
  useLoginMutation,
  useLogoutMutation,
  useRegisterMutation,
} from "@/features/auth/auth-api";
import type {
  AuthFlowLabels,
  AuthFormValues,
  AuthMode,
  AuthUser,
  FeedbackMessage,
} from "@/features/auth/types";
import { useI18n } from "@/features/i18n/use-i18n";
import { useToast } from "@/features/toast/use-toast";
import { getApiErrorMessage, isRequestError } from "@/lib/api/api-errors";

/** Form schema shared by React Hook Form and Zod validation. */
const createAuthFormSchema = (t: ReturnType<typeof useI18n>["t"]) =>
  z
    .object({
      mode: z.enum(["login", "register"]),
      name: z.string().trim().max(120, t("nameTooLong")),
      email: z.string().trim().min(1, t("emailIsRequired")).email(t("enterValidEmail")),
      password: z.string().min(8, t("passwordMinLength")),
    })
    .superRefine((values, context) => {
      if (values.mode === "register" && values.name.length === 0) {
        context.addIssue({
          code: "custom",
          path: ["name"],
          message: t("nameIsRequired"),
        });
      }
    });

/** Empty form state used when switching auth modes, signing in, or signing out. */
const EMPTY_AUTH_FORM: AuthFormValues = {
  mode: "login",
  name: "",
  email: "",
  password: "",
};

/** Options accepted by the auth flow hook. */
type UseAuthFlowOptions = {
  initialMode?: AuthMode;
};

/**
 * Coordinates auth session lookup, form validation, submit actions, and feedback.
 *
 * @returns State and handlers consumed by the authentication page UI.
 */
export const useAuthFlow = ({ initialMode = "login" }: UseAuthFlowOptions = {}) => {
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState<AuthUser | null>(null);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const { t } = useI18n();
  const { showToast } = useToast();
  const {
    data: currentUserData,
    error: currentUserError,
    isLoading: isLoadingSession,
  } = useGetCurrentUserQuery();
  const [loginUser] = useLoginMutation();
  const [logoutUser, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [registerUser] = useRegisterMutation();
  const {
    formState: { errors, isSubmitting },
    handleSubmit: handleFormSubmit,
    register: registerField,
    reset,
    watch,
  } = useForm<AuthFormValues>({
    defaultValues: { ...EMPTY_AUTH_FORM, mode: initialMode },
    mode: "onTouched",
    resolver: zodResolver(createAuthFormSchema(t)),
  });

  const mode = watch("mode");
  const labels = useMemo<AuthFlowLabels>(
    () => ({
      eyebrow: mode === "login" ? t("welcomeBack") : t("getStarted"),
      heading: mode === "login" ? t("signIn") : t("signUp"),
      submit: t("continue"),
      submitting: t("continuing"),
      alternate: mode === "login" ? t("signUp") : t("signIn"),
      passwordAutocomplete: mode === "login" ? "current-password" : "new-password",
    }),
    [mode, t],
  );
  const submitButtonState: "idle" | "error" = feedback?.tone === "error" ? "error" : "idle";

  const showAuthFeedback = useCallback(
    (nextFeedback: FeedbackMessage) => {
      setFeedback(nextFeedback);
      if (nextFeedback.tone === "success") {
        showToast({
          status: "success",
          title: t("success"),
          description: nextFeedback.text,
        });
      }
    },
    [showToast, t],
  );

  useEffect(() => {
    if (currentUserData?.user) {
      setSessionUser(currentUserData.user);
    }
  }, [currentUserData]);

  useEffect(() => {
    if (
      !currentUserError ||
      (isRequestError(currentUserError) && currentUserError.status === 401)
    ) {
      return;
    }

    showAuthFeedback({ tone: "error", text: getApiErrorMessage(currentUserError) });
  }, [currentUserError, showAuthFeedback]);

  const toggleMode = () => {
    const nextMode: AuthMode = mode === "login" ? "register" : "login";

    reset({ ...EMPTY_AUTH_FORM, mode: nextMode });
    setFeedback(null);
  };

  const submitAuthForm: SubmitHandler<AuthFormValues> = async (values) => {
    setFeedback(null);

    try {
      const response =
        values.mode === "login"
          ? await loginUser({ email: values.email, password: values.password }).unwrap()
          : await registerUser({
              name: values.name,
              email: values.email,
              password: values.password,
            }).unwrap();

      setSessionUser(response.user);
      reset({ ...EMPTY_AUTH_FORM, mode: initialMode });
      showAuthFeedback({
        tone: "success",
        text: values.mode === "login" ? t("welcomeBackSentence") : t("accountReady"),
      });
      router.push("/");
    } catch (error) {
      showAuthFeedback({ tone: "error", text: getApiErrorMessage(error) });
    }
  };

  const handleLogout = async () => {
    setFeedback(null);

    try {
      await logoutUser().unwrap();
      setSessionUser(null);
      reset({ ...EMPTY_AUTH_FORM, mode: initialMode });
      showAuthFeedback({ tone: "success", text: t("signedOut") });
    } catch (error) {
      showAuthFeedback({ tone: "error", text: getApiErrorMessage(error) });
    }
  };

  return {
    errors,
    handleFormSubmit,
    handleLogout,
    isLoadingSession,
    isLoggingOut,
    isSubmitting,
    labels,
    mode,
    registerField,
    sessionUser,
    submitAuthForm,
    submitButtonState,
    toggleMode,
  };
};
