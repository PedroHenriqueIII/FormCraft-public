"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DropdownFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

export const DropdownField = memo(function DropdownField({
  field,
  value,
  onChange,
  disabled,
}: DropdownFieldProps) {
  return (
    <Select
      value={(value as string) ?? ""}
      onValueChange={(val) => onChange?.(val)}
      disabled={disabled}
    >
      <SelectTrigger>
        <SelectValue placeholder={field.placeholder} />
      </SelectTrigger>
      <SelectContent>
        {field.options?.map((option) => (
          <SelectItem key={option.id} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});
