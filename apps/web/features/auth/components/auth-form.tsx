import { StatefulButton } from "@/components/motion/button";
import { AuthField } from "@/features/auth/components/auth-field";
import type { AuthFormProps } from "@/features/auth/types";
import { useI18n } from "@/features/i18n/use-i18n";

/** Login and registration form shell. */
export const AuthForm = ({
  errors,
  handleFormSubmit,
  isSubmitting,
  labels,
  mode,
  registerField,
  submitAuthForm,
  submitButtonState,
}: AuthFormProps) => {
  const { t } = useI18n();

  return (
    <form
      className="grid content-start gap-4"
      onSubmit={handleFormSubmit(submitAuthForm)}
      noValidate
    >
      <input type="hidden" {...registerField("mode")} />

      {mode === "register" ? (
        <AuthField
          autoComplete="name"
          error={errors.name}
          label={t("name")}
          name="name"
          placeholder="Ada Lovelace"
          registerField={registerField}
          type="text"
        />
      ) : null}

      <AuthField
        autoComplete="email"
        error={errors.email}
        label={t("email")}
        name="email"
        placeholder="you@example.com"
        registerField={registerField}
        type="email"
      />

      <AuthField
        autoComplete={labels.passwordAutocomplete}
        error={errors.password}
        label={t("password")}
        name="password"
        placeholder={t("passwordPlaceholder")}
        registerField={registerField}
        type="password"
      />

      <StatefulButton
        variant="primary"
        size="lg"
        ripple={true}
        state={isSubmitting ? "loading" : submitButtonState}
        loadingText={labels.submitting}
        errorText={t("tryAgain")}
        className="mt-2 h-[3.25rem] rounded-xl bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
        type="submit"
        disabled={isSubmitting}
      >
        <span className="inline-flex items-center gap-2">{labels.submit}</span>
      </StatefulButton>
    </form>
  );
};
