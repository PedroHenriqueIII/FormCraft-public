"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface MultipleChoiceFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

export const MultipleChoiceField = memo(function MultipleChoiceField({
  field,
  value,
  onChange,
  disabled,
}: MultipleChoiceFieldProps) {
  return (
    <RadioGroup
      value={(value as string) ?? ""}
      onValueChange={(val) => onChange?.(val)}
      disabled={disabled}
      className="space-y-2"
    >
      {field.options?.map((option) => (
        <div key={option.id} className="flex items-center space-x-2">
          <RadioGroupItem value={option.value} id={option.id} />
          <Label htmlFor={option.id} className="font-normal cursor-pointer">
            {option.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
});
