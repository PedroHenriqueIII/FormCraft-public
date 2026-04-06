"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import { Input } from "@/components/ui/input";

interface DateFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

/* eslint-disable @typescript-eslint/no-unused-vars */
export const DateField = memo(function DateField({
  field,
  value,
  onChange,
  disabled,
}: DateFieldProps) {
/* eslint-enable @typescript-eslint/no-unused-vars */
  return (
    <Input
      type="date"
      value={(value as string) ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
    />
  );
});
