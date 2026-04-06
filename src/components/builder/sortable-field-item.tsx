"use client";

import React, { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, Copy } from "lucide-react";
import type { FormField, FieldType } from "@/types/form";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SortableFieldItemProps {
  field: FormField;
  isSelected: boolean;
  onSelect: () => void;
}

const fieldTypeLabels: Record<FieldType, string> = {
  header: "Header",
  shortText: "Short Text",
  longText: "Long Text",
  multipleChoice: "Multiple Choice",
  checkbox: "Checkboxes",
  dropdown: "Dropdown",
  date: "Date",
  time: "Time",
  file: "File Upload",
  rating: "Rating",
  signature: "Signature",
  availability: "Availability",
};

export const SortableFieldItem = memo(function SortableFieldItem({
  field,
  isSelected,
  onSelect,
}: SortableFieldItemProps) {
  const { removeField, duplicateField } = useFormBuilderStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative rounded-lg border bg-card p-4 transition-colors",
        isSelected && "border-primary ring-2 ring-primary/20",
        isDragging && "opacity-50"
      )}
      onClick={onSelect}
    >
      <div className="flex items-start gap-3">
        <button
          className="mt-1 cursor-grab touch-none text-muted-foreground hover:text-foreground"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {fieldTypeLabels[field.type]}
            </span>
            {field.validation.required && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                Required
              </span>
            )}
          </div>
          <p className="mt-1 font-medium">{field.label}</p>
          {field.placeholder && (
            <p className="mt-0.5 text-sm text-muted-foreground truncate">
              {field.placeholder}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              duplicateField(field.id);
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              removeField(field.id);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  );
});
