import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import slugify from "slugify";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const form = await prisma.form.findUnique({
      where: { id: params.id },
    });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    const baseSlug = slugify(form.title, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 0;

    while (true) {
      const existingForm = await prisma.form.findUnique({
        where: { slug },
      });

      if (!existingForm || existingForm.id === form.id) {
        break;
      }

      counter++;
      slug = `${baseSlug}-${counter}`;
    }

    const updatedForm = await prisma.form.update({
      where: { id: params.id },
      data: {
        status: "published",
        slug,
        publishedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      slug: updatedForm.slug,
      publishedAt: updatedForm.publishedAt,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to publish form" },
      { status: 500 }
    );
  }
}