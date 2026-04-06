"use client";

import React, { memo, useState } from "react";
import { Plus, X, Pencil } from "lucide-react";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_PAGE_TITLE_LENGTH = 50;

export const PageTabs = memo(function PageTabs() {
  const {
    form,
    selectedPageId,
    addPage,
    removePage,
    selectPage,
    updatePage,
  } = useFormBuilderStore();

  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  if (!form) return null;

  const handleStartEdit = (pageId: string, currentTitle: string) => {
    setEditingPageId(pageId);
    setEditValue(currentTitle);
  };

  const handleSaveEdit = (pageId: string) => {
    const trimmed = editValue.trim();
    const truncated = trimmed.slice(0, MAX_PAGE_TITLE_LENGTH);
    if (truncated) {
      updatePage(pageId, { title: truncated });
    }
    setEditingPageId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, pageId: string) => {
    if (e.key === "Enter") {
      handleSaveEdit(pageId);
    } else if (e.key === "Escape") {
      setEditingPageId(null);
    }
  };

  return (
    <div className="flex items-center gap-1 border-b bg-muted/50 px-4">
      {form.pages.map((page) => (
        <div
          key={page.id}
          className={cn(
            "group flex items-center gap-1 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
            page.id === selectedPageId
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          {editingPageId === page.id ? (
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value.slice(0, MAX_PAGE_TITLE_LENGTH))}
              onBlur={() => handleSaveEdit(page.id)}
              onKeyDown={(e) => handleKeyDown(e, page.id)}
              autoFocus
              maxLength={MAX_PAGE_TITLE_LENGTH}
              className="w-24 rounded border px-1 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          ) : (
            <button
              onClick={() => selectPage(page.id)}
              className="flex items-center gap-1"
            >
              <span className="max-w-[100px] truncate">{page.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartEdit(page.id, page.title);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </button>
          )}
          {form.pages.length > 1 && (
            <button
              onClick={() => removePage(page.id)}
              className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      ))}
      <Button
        variant="ghost"
        size="sm"
        onClick={addPage}
        className="ml-2"
      >
        <Plus className="mr-1 h-4 w-4" />
        Add Page
      </Button>
    </div>
  );
});
