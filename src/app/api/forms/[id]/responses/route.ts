import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const submitResponseSchema = z.object({
  data: z.record(z.string(), z.any()),
  metadata: z
    .object({
      userAgent: z.string().optional(),
      duration: z.number().optional(),
    })
    .optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const responses = await prisma.formResponse.findMany({
      where: { formId: params.id },
      orderBy: { submittedAt: "desc" },
    });
    return NextResponse.json(responses);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch responses" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const parsed = submitResponseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Verify form exists and is published
    const form = await prisma.form.findUnique({
      where: { id: params.id },
      include: { integrations: true },
    });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    if (form.status !== "published") {
      return NextResponse.json(
        { error: "Form is not published" },
        { status: 400 }
      );
    }

    const response = await prisma.formResponse.create({
      data: {
        data: parsed.data.data as any, // eslint-disable-line @typescript-eslint/no-explicit-any
        metadata: parsed.data.metadata as any, // eslint-disable-line @typescript-eslint/no-explicit-any
        formId: params.id,
      },
    });

    // Process integrations in background
    processIntegrations(form.integrations, parsed.data.data, params.id);

    return NextResponse.json(response, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit response" },
      { status: 500 }
    );
  }
}

async function processIntegrations(
  integrations: { id: string; type: string; enabled: boolean; config: unknown }[],
  data: Record<string, unknown>,
  formId: string
) {
  for (const integration of integrations) {
    if (!integration.enabled) continue;

    try {
      switch (integration.type) {
        case "webhook": {
          const config = integration.config as { url: string; method?: string; headers?: Record<string, string> };
          await fetch(config.url, {
            method: config.method ?? "POST",
            headers: {
              "Content-Type": "application/json",
              ...config.headers,
            },
            body: JSON.stringify({ formId, data, submittedAt: new Date() }),
          });
          break;
        }

        case "email":
          // Email integration placeholder
          break;

        case "googleSheets":
          // Google Sheets integration placeholder
          break;
      }
    } catch (error) {
      console.error(`Integration ${integration.type} failed:`, error);
    }
  }
}
