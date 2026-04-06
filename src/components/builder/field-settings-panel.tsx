"use client";

import React, { memo } from "react";
import { Trash2, Plus } from "lucide-react";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const FieldSettingsPanel = memo(function FieldSettingsPanel() {
  const {
    form,
    selectedPageId,
    selectedFieldId,
    updateField,
    removeField,
    addFieldOption,
    removeFieldOption,
    updateFieldOption,
  } = useFormBuilderStore();

  const currentPage = form?.pages.find((p) => p.id === selectedPageId);
  const selectedField = currentPage?.fields.find((f) => f.id === selectedFieldId);

  if (!selectedField) {
    return (
      <Card>
        <CardContent className="flex h-64 items-center justify-center text-muted-foreground">
          <p>Select a field to configure</p>
        </CardContent>
      </Card>
    );
  }

  const hasOptions = ["multipleChoice", "dropdown", "checkbox"].includes(
    selectedField.type
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Field Settings</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeField(selectedField.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="field-label">Label</Label>
          <Input
            id="field-label"
            value={selectedField.label}
            onChange={(e) =>
              updateField(selectedField.id, { label: e.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="field-placeholder">
            {selectedField.type === "header" ? "Content (Markdown)" : "Placeholder"}
          </Label>
          {selectedField.type === "header" ? (
            <Textarea
              id="field-placeholder"
              value={selectedField.placeholder ?? ""}
              onChange={(e) =>
                updateField(selectedField.id, { placeholder: e.target.value })
              }
              rows={6}
              placeholder="# Your Header Here&#10;&#10;Write your description using **markdown**."
              className="font-mono text-sm"
            />
          ) : (
            <Input
              id="field-placeholder"
              value={selectedField.placeholder ?? ""}
              onChange={(e) =>
                updateField(selectedField.id, { placeholder: e.target.value })
              }
            />
          )}
        </div>

        {selectedField.type !== "header" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="field-description">Description</Label>
              <Textarea
                id="field-description"
                value={selectedField.description ?? ""}
                onChange={(e) =>
                  updateField(selectedField.id, { description: e.target.value })
                }
                rows={2}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="field-required">Required</Label>
              <Switch
                id="field-required"
                checked={selectedField.validation.required ?? false}
                onCheckedChange={(checked) =>
                  updateField(selectedField.id, {
                    validation: { ...selectedField.validation, required: checked },
                  })
                }
              />
            </div>
          </>
        )}

        {selectedField.type === "header" && (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-xs font-medium text-muted-foreground mb-2">Markdown Support</p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p><code className="bg-background px-1 rounded"># Heading 1</code></p>
              <p><code className="bg-background px-1 rounded">## Heading 2</code></p>
              <p><code className="bg-background px-1 rounded">**bold** *italic* ~~strikethrough~~</code></p>
              <p><code className="bg-background px-1 rounded">`inline code`</code></p>
              <p><code className="bg-background px-1 rounded">[link](url)</code></p>
              <p><code className="bg-background px-1 rounded">- list item</code></p>
            </div>
          </div>
        )}

        {selectedField.type === "shortText" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="min-length">Min Length</Label>
              <Input
                id="min-length"
                type="number"
                value={selectedField.validation.minLength ?? ""}
                onChange={(e) =>
                  updateField(selectedField.id, {
                    validation: {
                      ...selectedField.validation,
                      minLength: e.target.value
                        ? parseInt(e.target.value, 10)
                        : undefined,
                    },
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max-length">Max Length</Label>
              <Input
                id="max-length"
                type="number"
                value={selectedField.validation.maxLength ?? ""}
                onChange={(e) =>
                  updateField(selectedField.id, {
                    validation: {
                      ...selectedField.validation,
                      maxLength: e.target.value
                        ? parseInt(e.target.value, 10)
                        : undefined,
                    },
                  })
                }
              />
            </div>
          </>
        )}

        {selectedField.type === "rating" && (
          <div className="space-y-2">
            <Label htmlFor="max-rating">Max Rating</Label>
            <Select
              value={String((selectedField.settings?.maxRating as number) ?? 5)}
              onValueChange={(val) =>
                updateField(selectedField.id, {
                  settings: {
                    ...selectedField.settings,
                    maxRating: parseInt(val, 10),
                  },
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[3, 4, 5, 7, 10].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} stars
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {hasOptions && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Options</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addFieldOption(selectedField.id)}
              >
                <Plus className="mr-1 h-3 w-3" />
                Add
              </Button>
            </div>
            <div className="space-y-2">
              {selectedField.options?.map((option) => (
                <div key={option.id} className="flex items-center gap-2">
                  <Input
                    value={option.label}
                    onChange={(e) =>
                      updateFieldOption(selectedField.id, option.id, {
                        label: e.target.value,
                        value: e.target.value.toLowerCase().replace(/\s+/g, "_"),
                      })
                    }
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFieldOption(selectedField.id, option.id)}
                    disabled={(selectedField.options?.length ?? 0) <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
});
