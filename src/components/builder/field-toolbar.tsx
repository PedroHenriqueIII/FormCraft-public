"use client";

import React, { memo } from "react";
import {
  Heading,
  Type,
  AlignLeft,
  ListChecks,
  CheckSquare,
  ChevronDown,
  Calendar,
  Clock,
  Upload,
  Star,
  Pen,
  CalendarDays,
} from "lucide-react";
import type { FieldType } from "@/types/form";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FieldTypeButton {
  type: FieldType;
  label: string;
  icon: React.ElementType;
}

const fieldTypes: FieldTypeButton[] = [
  { type: "header", label: "Header", icon: Heading },
  { type: "shortText", label: "Short Text", icon: Type },
  { type: "longText", label: "Long Text", icon: AlignLeft },
  { type: "multipleChoice", label: "Multiple Choice", icon: ListChecks },
  { type: "checkbox", label: "Checkbox", icon: CheckSquare },
  { type: "dropdown", label: "Dropdown", icon: ChevronDown },
  { type: "date", label: "Date", icon: Calendar },
  { type: "time", label: "Time", icon: Clock },
  { type: "file", label: "File Upload", icon: Upload },
  { type: "rating", label: "Rating", icon: Star },
  { type: "signature", label: "Signature", icon: Pen },
  { type: "availability", label: "Availability", icon: CalendarDays },
];

export const FieldToolbar = memo(function FieldToolbar() {
  const { addField, selectedPageId } = useFormBuilderStore();

  return (
    <div className="flex flex-wrap gap-2">
      {fieldTypes.map(({ type, label, icon: Icon }) => (
        <Button
          key={type}
          variant="outline"
          size="sm"
          onClick={() => addField(type)}
          disabled={!selectedPageId}
          className={cn("flex items-center gap-2")}
        >
          <Icon className="h-4 w-4" />
          <span className="hidden sm:inline">{label}</span>
        </Button>
      ))}
    </div>
  );
});
