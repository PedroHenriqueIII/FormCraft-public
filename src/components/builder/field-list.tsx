"use client";

import React, { memo, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { SortableFieldItem } from "./sortable-field-item";
export const FieldList = memo(function FieldList() {
  const { form, selectedPageId, selectedFieldId, reorderFields, selectField } =
    useFormBuilderStore();

  const currentPage = form?.pages.find((p) => p.id === selectedPageId);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || !currentPage || active.id === over.id) return;

      const oldIndex = currentPage.fields.findIndex((f) => f.id === active.id);
      const newIndex = currentPage.fields.findIndex((f) => f.id === over.id);

      if (oldIndex === -1 || newIndex === -1) return;

      const newFields = arrayMove(currentPage.fields, oldIndex, newIndex).map(
        (field, index) => ({ ...field, order: index })
      );

      reorderFields(currentPage.id, newFields);
    },
    [currentPage, reorderFields]
  );

  if (!currentPage) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Select a page to start adding fields
      </div>
    );
  }

  if (currentPage.fields.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
        <p className="text-lg font-medium">No fields yet</p>
        <p className="text-sm">Add fields from the toolbar to get started</p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={currentPage.fields.map((f) => f.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {currentPage.fields
            .sort((a, b) => a.order - b.order)
            .map((field) => (
              <SortableFieldItem
                key={field.id}
                field={field}
                isSelected={field.id === selectedFieldId}
                onSelect={() => selectField(field.id)}
              />
            ))}
        </div>
      </SortableContext>
    </DndContext>
  );
});
