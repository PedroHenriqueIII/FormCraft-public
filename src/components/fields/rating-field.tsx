"use client";

import React, { memo, useState } from "react";
import { Star } from "lucide-react";
import type { FormField } from "@/types/form";
import { cn } from "@/lib/utils";

interface RatingFieldProps {
  field: FormField;
  value?: unknown;
  onChange?: (value: unknown) => void;
  disabled?: boolean;
}

export const RatingField = memo(function RatingField({
  field,
  value,
  onChange,
  disabled,
}: RatingFieldProps) {
  const maxRating = (field.settings?.maxRating as number) ?? 5;
  const currentRating = (value as number) ?? 0;
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxRating }, (_, i) => i + 1).map((rating) => (
        <button
          key={rating}
          type="button"
          disabled={disabled}
          onClick={() => onChange?.(rating)}
          onMouseEnter={() => setHoverRating(rating)}
          onMouseLeave={() => setHoverRating(0)}
          className={cn(
            "rounded-sm p-0.5 transition-colors",
            disabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
        >
          <Star
            className={cn(
              "h-6 w-6 transition-colors",
              (hoverRating || currentRating) >= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground"
            )}
          />
        </button>
      ))}
    </div>
  );
});
