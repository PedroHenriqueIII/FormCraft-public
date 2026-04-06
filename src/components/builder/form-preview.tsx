"use client";

import React, { memo } from "react";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { FieldRenderer } from "@/components/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const FormPreview = memo(function FormPreview() {
  const { form, selectedPageId } = useFormBuilderStore();

  if (!form) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        No form to preview
      </div>
    );
  }

  const currentPage = form.pages.find((p) => p.id === selectedPageId);

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">{form.title}</h1>
          {form.description && (
            <p className="mt-2 text-muted-foreground">{form.description}</p>
          )}
        </div>

        {form.settings.showProgressBar && form.pages.length > 1 && (
          <div className="h-2 w-full rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{
                width: `${
                  ((form.pages.findIndex((p) => p.id === selectedPageId) + 1) /
                    form.pages.length) *
                  100
                }%`,
              }}
            />
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>{currentPage?.title ?? "Page 1"}</CardTitle>
            {currentPage?.description && (
              <p className="text-sm text-muted-foreground">
                {currentPage.description}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {currentPage?.fields
              .sort((a, b) => a.order - b.order)
              .map((field) => (
                <FieldRenderer key={field.id} field={field} disabled />
              ))}
            {currentPage?.fields.length === 0 && (
              <p className="py-8 text-center text-muted-foreground">
                No fields on this page yet
              </p>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <button
            type="button"
            className="rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground"
          >
            {form.settings.submitButtonText}
          </button>
        </div>
      </div>
    </div>
  );
});
