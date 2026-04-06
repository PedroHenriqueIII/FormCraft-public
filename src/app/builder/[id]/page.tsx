"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Save, Send } from "lucide-react";
import Link from "next/link";
import { useFormBuilderStore } from "@/lib/store/form-builder-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldList } from "@/components/builder/field-list";
import { FieldToolbar } from "@/components/builder/field-toolbar";
import { FieldSettingsPanel } from "@/components/builder/field-settings-panel";
import { FormPreview } from "@/components/builder/form-preview";
import { PageTabs } from "@/components/builder/page-tabs";
import { BookingSettingsPanel } from "@/components/builder/booking-settings-panel";
import { toast } from "@/components/ui/use-toast";

export default function BuilderPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const {
    form,
    isPreviewMode,
    isSaving,
    isDirty,
    canPublish,
    initForm,
    updateFormMeta,
    setPreviewMode,
    setSaving,
    setDirty,
    markAsPublished,
  } = useFormBuilderStore();

  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    loadForm();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadForm() {
    try {
      const res = await fetch(`/api/forms/${id}`);
      if (res.ok) {
        const data = await res.json();
        initForm(data);
      }
    } catch (error) {
      console.error("Failed to load form:", error);
    }
  }

  async function saveForm() {
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/forms/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          pages: form.pages.map((p) => ({
            id: p.id,
            title: p.title,
            description: p.description,
            order: p.order,
            fields: p.fields.map((f) => ({
              id: f.id,
              type: f.type,
              label: f.label,
              placeholder: f.placeholder,
              description: f.description,
              options: f.options,
              validation: f.validation,
              order: f.order,
              settings: f.settings,
            })),
          })),
          settings: form.settings,
        }),
      });

      if (res.ok) {
        setDirty(false);
        useFormBuilderStore.getState().markAsSaved();
        toast({ title: "Form saved successfully" });
      } else {
        toast({ title: "Failed to save form", variant: "destructive" });
      }
    } catch {
      toast({ title: "Failed to save form", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function publishForm() {
    if (!form) return;
    setIsPublishing(true);
    try {
      const res = await fetch(`/api/forms/${id}/publish`, {
        method: "POST",
      });

      if (res.ok) {
        const data = await res.json();
        markAsPublished();
        toast({ title: "Form published successfully!" });
        window.open(`/forms/${data.slug}/view`, "_blank");
      } else {
        const error = await res.json();
        toast({ title: error.error ?? "Failed to publish form", variant: "destructive" });
      }
    } catch {
      toast({ title: "Failed to publish form", variant: "destructive" });
    } finally {
      setIsPublishing(false);
    }
  }

  if (!form) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex h-14 items-center justify-between border-b px-4">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <Input
            value={form.title}
            onChange={(e) => updateFormMeta({ title: e.target.value })}
            className="h-8 w-64 border-transparent bg-transparent text-lg font-semibold focus:border-input"
          />
        </div>
        <div className="flex items-center gap-2">
          {isDirty && (
            <span className="text-xs text-muted-foreground">Unsaved changes</span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewMode(!isPreviewMode)}
          >
            {isPreviewMode ? (
              <>
                <EyeOff className="mr-2 h-4 w-4" />
                Edit
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </>
            )}
          </Button>
          <Button size="sm" onClick={saveForm} disabled={isSaving || !isDirty}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={publishForm}
            disabled={!canPublish() || isPublishing}
          >
            <Send className="mr-2 h-4 w-4" />
            {isPublishing ? "Publishing..." : "Publish"}
          </Button>
        </div>
      </header>

      {/* Page Tabs */}
      <PageTabs />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {isPreviewMode ? (
          <div className="flex-1 overflow-y-auto bg-muted/30">
            <FormPreview />
          </div>
        ) : (
          <>
            {/* Editor Panel */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="border-b p-4">
                <FieldToolbar />
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <FieldList />
              </div>
            </div>

            {/* Settings Panel */}
            <div className="w-80 border-l overflow-y-auto p-4">
              <FieldSettingsPanel />
              <BookingSettingsPanel />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
