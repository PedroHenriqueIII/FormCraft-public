"use client";

import React, { memo, useCallback } from "react";
import type { FormField } from "@/types/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface CheckboxFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

export const CheckboxField = memo(function CheckboxField({
  field,
  value,
  onChange,
  disabled,
}: CheckboxFieldProps) {
  const selectedValues = (value as string[]) ?? [];

  const handleToggle = useCallback(
    (optionValue: string, checked: boolean) => {
      const newValues = checked
        ? [...selectedValues, optionValue]
        : selectedValues.filter((v) => v !== optionValue);
      onChange?.(newValues);
    },
    [selectedValues, onChange]
  );

  return (
    <div className="space-y-2">
      {field.options?.map((option) => (
        <div key={option.id} className="flex items-center space-x-2">
          <Checkbox
            id={option.id}
            checked={selectedValues.includes(option.value)}
            onCheckedChange={(checked) =>
              handleToggle(option.value, checked === true)
            }
            disabled={disabled}
          />
          <Label htmlFor={option.id} className="font-normal cursor-pointer">
            {option.label}
          </Label>
        </div>
      ))}
    </div>
  );
});
