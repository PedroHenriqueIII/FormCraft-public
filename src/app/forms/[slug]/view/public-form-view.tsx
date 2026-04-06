"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Form as FormType, FormPage as FormPageType } from "@/types/form";
import { FieldRenderer } from "@/components/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

interface PublicFormViewProps {
  form: FormType & {
    pages: (FormPageType & { fields: (import("@/types/form").FormField & { order: number })[] })[];
    settings: import("@/types/form").FormSettings | null;
  };
}

export function PublicFormView({ form }: PublicFormViewProps) {
  const router = useRouter();
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const currentPage = form.pages[currentPageIndex];
  const totalPages = form.pages.length;

  const handleFieldChange = (fieldId: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/forms/${form.id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: formData }),
      });

      if (res.ok) {
        setIsSubmitted(true);
        if (form.settings?.redirectUrl) {
          router.push(form.settings.redirectUrl);
        }
      } else {
        toast({ title: "Failed to submit form", variant: "destructive" });
      }
    } catch {
      toast({ title: "Failed to submit form", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextPage = () => {
    if (currentPageIndex < totalPages - 1) {
      setCurrentPageIndex((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex((prev) => prev - 1);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <div className="text-4xl mb-4">✓</div>
            <h2 className="text-xl font-semibold mb-2">Thank you!</h2>
            <p className="text-muted-foreground">
              {form.settings?.successMessage ?? "Thank you for your submission!"}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">{form.title}</h1>
          {form.description && (
            <p className="mt-2 text-muted-foreground">{form.description}</p>
          )}
        </div>

        {form.settings?.showProgressBar && totalPages > 1 && (
          <div className="h-2 w-full rounded-full bg-secondary">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${((currentPageIndex + 1) / totalPages) * 100}%`,
                backgroundColor: form.settings.primaryColor ?? "#6366f1",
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
                <FieldRenderer
                  key={field.id}
                  field={field}
                  value={formData[field.id]}
                  onChange={(value) => handleFieldChange(field.id, value)}
                />
              ))}
            {currentPage?.fields.length === 0 && (
              <p className="py-8 text-center text-muted-foreground">
                No fields on this page
              </p>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevPage}
            disabled={currentPageIndex === 0 || !form.settings?.allowBackNavigation}
          >
            Previous
          </Button>
          <div className="space-x-2">
            {currentPageIndex < totalPages - 1 ? (
              <Button
                onClick={handleNextPage}
                style={{
                  backgroundColor: form.settings?.primaryColor ?? "#6366f1",
                }}
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                style={{
                  backgroundColor: form.settings?.primaryColor ?? "#6366f1",
                }}
              >
                {isSubmitting ? "Submitting..." : form.settings?.submitButtonText ?? "Submit"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}