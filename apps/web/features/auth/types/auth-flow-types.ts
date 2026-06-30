/** Authentication mode selected in the form. */
export type AuthMode = "login" | "register";

/** Form values accepted by the authentication page. */
export type AuthFormValues = {
  mode: AuthMode;
  name: string;
  email: string;
  password: string;
};

/** Feedback displayed after authentication actions. */
export type FeedbackMessage = {
  tone: "success" | "error";
  text: string;
};

/** Labels derived from the current authentication mode. */
export type AuthFlowLabels = {
  eyebrow: string;
  heading: string;
  submit: string;
  submitting: string;
  alternate: string;
  passwordAutocomplete: "current-password" | "new-password";
};
