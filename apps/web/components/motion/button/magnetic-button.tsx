"use client";

import { forwardRef } from "react";
import { Magnetic } from "../magnetic";
import { Button } from "./button";
import type { MagneticButtonProps } from "./types";

/** BeUI button with optional cursor-follow magnetic feedback. */
export const MagneticButton = forwardRef<HTMLButtonElement, MagneticButtonProps>(
  ({ strength = 0.25, magneticClassName, children, ...rest }, ref) => {
    return (
      <Magnetic strength={strength} className={magneticClassName}>
        <Button ref={ref} {...rest}>
          {children}
        </Button>
      </Magnetic>
    );
  },
);

MagneticButton.displayName = "MagneticButton";
