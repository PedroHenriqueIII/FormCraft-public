import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createFormSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
});

export async function GET() {
  try {
    const forms = await prisma.form.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        publishedAt: true,
        _count: { select: { responses: true } },
      },
    });
    return NextResponse.json(forms);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch forms" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "default@local.com",
          name: "Default User",
        },
      });
    }

    const form = await prisma.form.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        userId: user.id,
        pages: {
          create: {
            title: "Page 1",
            order: 0,
          },
        },
        settings: {
          create: {
            theme: "light",
            primaryColor: "#6366f1",
            showProgressBar: true,
            allowBackNavigation: true,
            submitButtonText: "Submit",
            successMessage: "Thank you for your submission!",
          },
        },
      },
      include: {
        pages: { include: { fields: true } },
        settings: true,
        conditionalLogic: true,
        availability: true,
        integrations: true,
      },
    });

    return NextResponse.json(form, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create form" },
      { status: 500 }
    );
  }
}
