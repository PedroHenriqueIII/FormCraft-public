"use client";

import React, { memo } from "react";
import type { FormField } from "@/types/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AvailabilityFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

/* eslint-disable @typescript-eslint/no-unused-vars */
export const AvailabilityField = memo(function AvailabilityField({
  field,
  value,
  onChange,
  disabled,
}: AvailabilityFieldProps) {
/* eslint-enable @typescript-eslint/no-unused-vars */
  const currentValue = (value as { date?: string; time?: string }) ?? {};

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Select Date</Label>
          <Input
            type="date"
            value={currentValue.date ?? ""}
            onChange={(e) =>
              onChange?.({ ...currentValue, date: e.target.value })
            }
            disabled={disabled}
          />
        </div>
        <div className="space-y-2">
          <Label>Select Time</Label>
          <Input
            type="time"
            value={currentValue.time ?? ""}
            onChange={(e) =>
              onChange?.({ ...currentValue, time: e.target.value })
            }
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
});
