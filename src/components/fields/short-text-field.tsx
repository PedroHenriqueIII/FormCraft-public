"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import { Input } from "@/components/ui/input";

interface ShortTextFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

export const ShortTextField = memo(function ShortTextField({
  field,
  value,
  onChange,
  disabled,
}: ShortTextFieldProps) {
  return (
    <Input
      type="text"
      placeholder={field.placeholder}
      value={(value as string) ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
      minLength={field.validation.minLength}
      maxLength={field.validation.maxLength}
    />
  );
});
