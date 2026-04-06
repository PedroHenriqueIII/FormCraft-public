import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PublicFormView } from "./public-form-view";
import type { Form, FormPage, FormField, FormSettings, ConditionalLogic, FormIntegration, FieldOption, FormFieldValidation } from "@/types/form";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  
  const form = await prisma.form.findUnique({
    where: { slug, status: "published" },
    select: { title: true, description: true },
  });

  if (!form) {
    return { title: "Form not found" };
  }

  return {
    title: form.title,
    description: form.description ?? `Submit form: ${form.title}`,
  };
}

interface PrismaFormWithRelations {
  id: string;
  title: string;
  description: string | null;
  slug: string | null;
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  pages: {
    id: string;
    title: string;
    description: string | null;
    order: number;
    formId: string;
    fields: {
      id: string;
      type: string;
      label: string;
      placeholder: string | null;
      description: string | null;
      options: unknown;
      validation: unknown;
      order: number;
      settings: unknown;
      pageId: string;
    }[];
  }[];
  settings: {
    theme: string;
    primaryColor: string;
    showProgressBar: boolean;
    allowBackNavigation: boolean;
    submitButtonText: string;
    successMessage: string;
    redirectUrl: string | null;
    notificationEmail: string | null;
  } | null;
  conditionalLogic: {
    id: string;
    name: string | null;
    rules: unknown;
    operator: string;
    action: unknown;
    formId: string;
  }[];
  integrations: {
    id: string;
    type: string;
    enabled: boolean;
    config: unknown;
    formId: string;
  }[];
}

function transformPrismaForm(form: PrismaFormWithRelations): Form {
  const pages: FormPage[] = form.pages.map((page) => ({
    id: page.id,
    title: page.title,
    description: page.description ?? undefined,
    order: page.order,
    fields: page.fields.map((field) => ({
      id: field.id,
      type: field.type as FormField["type"],
      label: field.label,
      placeholder: field.placeholder ?? undefined,
      description: field.description ?? undefined,
      options: (field.options as FieldOption[]) ?? undefined,
      validation: (field.validation as FormFieldValidation) ?? { required: false },
      order: field.order,
      settings: (field.settings as Record<string, unknown>) ?? {},
    })),
  }));

  const settings: FormSettings = form.settings ? {
    theme: form.settings.theme as "light" | "dark" | "system",
    primaryColor: form.settings.primaryColor,
    showProgressBar: form.settings.showProgressBar,
    allowBackNavigation: form.settings.allowBackNavigation,
    submitButtonText: form.settings.submitButtonText,
    successMessage: form.settings.successMessage,
    redirectUrl: form.settings.redirectUrl ?? undefined,
    notificationEmail: form.settings.notificationEmail ?? undefined,
  } : {
    theme: "light",
    primaryColor: "#6366f1",
    showProgressBar: true,
    allowBackNavigation: true,
    submitButtonText: "Submit",
    successMessage: "Thank you for your submission!",
  };

  return {
    id: form.id,
    title: form.title,
    description: form.description ?? undefined,
    slug: form.slug ?? undefined,
    pages,
    conditionalLogic: form.conditionalLogic as ConditionalLogic[],
    settings,
    integrations: form.integrations as FormIntegration[],
    availabilitySlots: [],
    status: form.status,
    createdAt: form.createdAt,
    updatedAt: form.updatedAt,
    publishedAt: form.publishedAt ?? undefined,
  };
}

export default async function PublicFormPage({ params }: PageProps) {
  const { slug } = await params;

  const prismaForm = await prisma.form.findUnique({
    where: { slug, status: "published" },
    include: {
      pages: {
        include: { fields: true },
        orderBy: { order: "asc" },
      },
      settings: true,
      conditionalLogic: true,
      integrations: true,
    },
  });

  if (!prismaForm) {
    notFound();
  }

  const form = transformPrismaForm(prismaForm as unknown as PrismaFormWithRelations);

  return <PublicFormView form={form} />;
}