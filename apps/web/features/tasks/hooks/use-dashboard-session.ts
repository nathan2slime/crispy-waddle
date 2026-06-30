import { useEffect, useState } from "react";
import { useGetCurrentUserQuery, useLogoutMutation } from "@/features/auth/auth-api";
import { useI18n } from "@/features/i18n/use-i18n";
import { useToast } from "@/features/toast/use-toast";
import { getApiErrorMessage, isRequestError } from "@/lib/api/api-errors";

const SESSION_LOADING_TIMEOUT_MS = 8_000;

/** Reads the authenticated profile and exposes a toast-aware logout action. */
export const useDashboardSession = () => {
  const { showToast } = useToast();
  const { t } = useI18n();
  const {
    data: currentUserData,
    error: currentUserError,
    isLoading: isLoadingUser,
    refetch: retrySession,
  } = useGetCurrentUserQuery();
  const [logoutUser, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [hasSessionTimedOut, setHasSessionTimedOut] = useState(false);
  const user = currentUserData?.user;
  const isUnauthorized = isRequestError(currentUserError) && currentUserError.status === 401;
  const isSignedOut = !isLoadingUser && !hasSessionTimedOut && (!user || isUnauthorized);
  const sessionErrorMessage = hasSessionTimedOut
    ? "Session check is taking too long. Check the API service and try again."
    : currentUserError && !isUnauthorized
      ? getApiErrorMessage(currentUserError)
      : null;

  useEffect(() => {
    if (!isLoadingUser || user || currentUserError) {
      setHasSessionTimedOut(false);

      return;
    }

    const timeoutId = window.setTimeout(() => {
      setHasSessionTimedOut(true);
    }, SESSION_LOADING_TIMEOUT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [currentUserError, isLoadingUser, user]);

  const handleRetrySession = () => {
    setHasSessionTimedOut(false);
    retrySession();
  };

  const handleLogout = async () => {
    await logoutUser().unwrap();
    showToast({ status: "success", title: t("signedOut"), description: t("sessionCleared") });
  };

  return {
    handleLogout,
    isLoadingUser: isLoadingUser && !hasSessionTimedOut,
    isLoggingOut,
    isSignedOut,
    retrySession: handleRetrySession,
    sessionErrorMessage,
    user,
  };
};
