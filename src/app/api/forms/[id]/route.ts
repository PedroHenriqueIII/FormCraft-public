import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateFormSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  bookingEnabled: z.boolean().optional(),
  bookingMode: z.enum(["separated", "unified", "date_only"]).optional(),
  dateFieldId: z.string().optional().nullable(),
  timeFieldId: z.string().optional().nullable(),
  datetimeFieldId: z.string().optional().nullable(),
  capacityPerSlot: z.number().int().min(1).optional().nullable(),
  availabilityCredentialId: z.string().optional().nullable(),
  availabilityTableName: z.string().optional().nullable(),
  availabilityDatetimeColumn: z.string().optional().nullable(),
  pages: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string().optional().nullable(),
        order: z.number(),
        fields: z.array(
          z.object({
            id: z.string(),
            type: z.string(),
            label: z.string(),
            placeholder: z.string().optional().nullable(),
            description: z.string().optional().nullable(),
            options: z.any().optional().nullable(),
            validation: z.any().optional().nullable(),
            order: z.number(),
            settings: z.any().optional().nullable(),
          })
        ),
      })
    )
    .optional(),
  settings: z
    .object({
      theme: z.string().optional(),
      primaryColor: z.string().optional(),
      showProgressBar: z.boolean().optional(),
      allowBackNavigation: z.boolean().optional(),
      submitButtonText: z.string().optional(),
      successMessage: z.string().optional(),
      redirectUrl: z.string().optional().nullable(),
      notificationEmail: z.string().optional().nullable(),
    })
    .optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const form = await prisma.form.findUnique({
      where: { id: params.id },
      include: {
        pages: {
          include: { fields: true },
          orderBy: { order: "asc" },
        },
        settings: true,
        conditionalLogic: true,
        availability: true,
        integrations: true,
      },
    });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    return NextResponse.json(form);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch form" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const parsed = updateFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { pages, settings, ...formData } = parsed.data;

    // Update form metadata (excluding status - must use /publish endpoint)
    await prisma.form.update({
      where: { id: params.id },
      data: {
        title: formData.title,
        description: formData.description,
        bookingEnabled: formData.bookingEnabled,
        bookingMode: formData.bookingMode,
        dateFieldId: formData.dateFieldId,
        timeFieldId: formData.timeFieldId,
        datetimeFieldId: formData.datetimeFieldId,
        capacityPerSlot: formData.capacityPerSlot,
        availabilityCredentialId: formData.availabilityCredentialId,
        availabilityTableName: formData.availabilityTableName,
        availabilityDatetimeColumn: formData.availabilityDatetimeColumn,
      },
    });

    // Update settings if provided
    if (settings) {
      await prisma.formSettings.updateMany({
        where: { formId: params.id },
        data: settings,
      });
    }

    // Sync pages and fields if provided
    if (pages) {
      // Delete removed pages
      const pageIds = pages.map((p) => p.id);
      await prisma.formPage.deleteMany({
        where: { formId: params.id, id: { notIn: pageIds } },
      });

      for (const page of pages) {
        // Upsert page
        await prisma.formPage.upsert({
          where: { id: page.id },
          create: {
            id: page.id,
            title: page.title,
            description: page.description,
            order: page.order,
            formId: params.id,
          },
          update: {
            title: page.title,
            description: page.description,
            order: page.order,
          },
        });

        // Delete removed fields
        const fieldIds = page.fields.map((f) => f.id);
        await prisma.formField.deleteMany({
          where: { pageId: page.id, id: { notIn: fieldIds } },
        });

        // Upsert fields
        for (const field of page.fields) {
          await prisma.formField.upsert({
            where: { id: field.id },
            create: {
              id: field.id,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              type: field.type as any,
              label: field.label,
              placeholder: field.placeholder,
              description: field.description,
              options: field.options,
              validation: field.validation,
              order: field.order,
              settings: field.settings,
              pageId: page.id,
            },
            update: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              type: field.type as any,
              label: field.label,
              placeholder: field.placeholder,
              description: field.description,
              options: field.options,
              validation: field.validation,
              order: field.order,
              settings: field.settings,
            },
          });
        }
      }
    }

    // Fetch complete updated form
    const updatedForm = await prisma.form.findUnique({
      where: { id: params.id },
      include: {
        pages: {
          include: { fields: true },
          orderBy: { order: "asc" },
        },
        settings: true,
        conditionalLogic: true,
        availability: true,
        integrations: true,
      },
    });

    return NextResponse.json(updatedForm);
  } catch {
    return NextResponse.json(
      { error: "Failed to update form" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const parsed = updateFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const bookingData = parsed.data;

    await prisma.form.update({
      where: { id: params.id },
      data: {
        bookingEnabled: bookingData.bookingEnabled,
        bookingMode: bookingData.bookingMode,
        dateFieldId: bookingData.dateFieldId,
        timeFieldId: bookingData.timeFieldId,
        datetimeFieldId: bookingData.datetimeFieldId,
        capacityPerSlot: bookingData.capacityPerSlot,
        availabilityCredentialId: bookingData.availabilityCredentialId,
        availabilityTableName: bookingData.availabilityTableName,
        availabilityDatetimeColumn: bookingData.availabilityDatetimeColumn,
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to update form" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.form.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete form error:", error);
    return NextResponse.json(
      { error: "Failed to delete form", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
