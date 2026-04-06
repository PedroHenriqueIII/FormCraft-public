"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import { Textarea } from "@/components/ui/textarea";

interface LongTextFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

export const LongTextField = memo(function LongTextField({
  field,
  value,
  onChange,
  disabled,
}: LongTextFieldProps) {
  return (
    <Textarea
      placeholder={field.placeholder}
      value={(value as string) ?? ""}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
      rows={4}
    />
  );
});
