"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import { cn } from "@/lib/utils";
import { HeaderField } from "./header-field";
import { ShortTextField } from "./short-text-field";
import { LongTextField } from "./long-text-field";
import { MultipleChoiceField } from "./multiple-choice-field";
import { CheckboxField } from "./checkbox-field";
import { DropdownField } from "./dropdown-field";
import { DateField } from "./date-field";
import { TimeField } from "./time-field";
import { FileUploadField } from "./file-upload-field";
import { RatingField } from "./rating-field";
import { SignatureField } from "./signature-field";
import { AvailabilityField } from "./availability-field";

interface FieldRendererProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  error?: string;
  disabled?: boolean;
}

const fieldComponents = {
  header: HeaderField,
  shortText: ShortTextField,
  longText: LongTextField,
  multipleChoice: MultipleChoiceField,
  checkbox: CheckboxField,
  dropdown: DropdownField,
  date: DateField,
  time: TimeField,
  file: FileUploadField,
  rating: RatingField,
  signature: SignatureField,
  availability: AvailabilityField,
} as const;

export const FieldRenderer = memo(function FieldRenderer({
  field,
  value,
  onChange,
  error,
  disabled,
}: FieldRendererProps) {
  const Component = fieldComponents[field.type];

  if (!Component) {
    return (
      <div className="rounded-md border border-destructive p-4">
        <p className="text-sm text-destructive">
          Unknown field type: {field.type}
        </p>
      </div>
    );
  }

  if (field.type === "header") {
    return <Component field={field} />;
  }

  return (
    <div className={cn("space-y-2", disabled && "opacity-50 pointer-events-none")}>
      <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
        {field.label}
        {field.validation.required && (
          <span className="text-destructive ml-1">*</span>
        )}
      </label>
      {field.description && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}
      <Component
        field={field}
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
});
