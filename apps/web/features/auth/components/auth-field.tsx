import type { AuthFieldProps } from "@/features/auth/types";

/** React Hook Form connected auth input with accessible validation feedback. */
export const AuthField = ({
  autoComplete,
  error,
  label,
  name,
  placeholder,
  registerField,
  type,
}: AuthFieldProps) => {
  const errorId = `${name}-error`;

  return (
    <label className="grid gap-2 text-sm font-bold text-text">
      <span>{label}</span>
      <input
        className="h-12 rounded-xl border border-input-border bg-input px-4 text-text outline-none transition placeholder:text-input-placeholder focus:border-input-focus focus:ring-4 focus:ring-ring-soft"
        autoComplete={autoComplete}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        placeholder={placeholder}
        type={type}
        {...registerField(name)}
      />
      {error ? (
        <span className="text-sm font-medium text-danger" id={errorId}>
          {error.message}
        </span>
      ) : null}
    </label>
  );
};
