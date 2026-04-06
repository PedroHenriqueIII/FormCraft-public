"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import { Input } from "@/components/ui/input";

interface TimeFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

/* eslint-disable @typescript-eslint/no-unused-vars */
export const TimeField = memo(function TimeField({
  field,
  value,
  onChange,
  disabled,
}: TimeFieldProps) {
/* eslint-enable @typescript-eslint/no-unused-vars */
  return (
    <Input
      type="time"
      value={(value as string) ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
    />
  );
});
