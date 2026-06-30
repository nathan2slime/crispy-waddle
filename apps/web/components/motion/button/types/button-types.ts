import type { HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

/** Props for the BeUI spring-pressed button. */
export type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pressScale?: number;
  ripple?: boolean;
  children?: ReactNode;
};

export type Ripple = {
  id: number;
  x: number;
  y: number;
  size: number;
};

export type ButtonState = "idle" | "loading" | "success" | "error";

/** Props for the BeUI stateful button. */
export type StatefulButtonProps = Omit<ButtonProps, "children"> & {
  state?: ButtonState;
  children: ReactNode;
  loadingText?: ReactNode;
  successText?: ReactNode;
  errorText?: ReactNode;
  icon?: ReactNode;
};

export type IconSlotProps = {
  keyId: string;
  children: ReactNode;
};

export type TextSlotProps = {
  value: string;
  children: ReactNode;
};

/** Props for the BeUI magnetic button wrapper. */
export type MagneticButtonProps = ButtonProps & {
  strength?: number;
  magneticClassName?: string;
};
