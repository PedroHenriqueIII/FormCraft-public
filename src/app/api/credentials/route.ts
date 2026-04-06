import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import pkg from "pg";
const { Pool } = pkg;

const createPostgresSchema = z.object({
  name: z.string().min(1).max(100),
  host: z.string().min(1),
  port: z.number().int().min(1).max(65535),
  database: z.string().min(1),
  user: z.string().min(1),
  password: z.string().min(1),
  ssl: z.boolean().optional(),
});

const createGoogleSheetsSchema = z.object({
  name: z.string().min(1).max(100),
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

const createWebhookSchema = z.object({
  name: z.string().min(1).max(100),
  url: z.string().url(),
});

async function testPostgresConnection(
  host: string,
  port: number,
  database: string,
  user: string,
  password: string,
  ssl: boolean
): Promise<{ success: boolean; error?: string }> {
  const pool = new Pool({
    host,
    port,
    database,
    user,
    password,
    ssl: ssl ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: 5000,
  });

  try {
    const client = await pool.connect();
    client.release();
    await pool.end();
    return { success: true };
  } catch (error) {
    await pool.end();
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: errorMessage };
  }
}

async function testGoogleSheetsConnection(
  accessToken: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(
      "https://www.googleapis.com/drive/v3/about?fields=user",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: `Google API error: ${errorText}` };
    }

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: errorMessage };
  }
}

async function testWebhookConnection(
  url: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
    });

    // Consider 2xx, 3xx, 4xx as "reachable" - only 5xx is a real error
    if (response.status >= 500) {
      return { success: false, error: `Webhook returned server error: ${response.status}` };
    }

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: errorMessage };
  }
}

export async function GET() {
  try {
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "default@local.com",
          name: "Default User",
        },
      });
    }

    const credentials = await prisma.credential.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        type: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(credentials);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch credentials" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, ...data } = body;

    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "default@local.com",
          name: "Default User",
        },
      });
    }

    let encryptedPayload = "";

    if (type === "postgres") {
      const parsed = createPostgresSchema.safeParse(data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid input", details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      // Test database connection before saving
      const connectionTest = await testPostgresConnection(
        parsed.data.host,
        parsed.data.port,
        parsed.data.database,
        parsed.data.user,
        parsed.data.password,
        parsed.data.ssl || false
      );

      if (!connectionTest.success) {
        return NextResponse.json(
          { error: "Connection failed", details: connectionTest.error },
          { status: 400 }
        );
      }

      encryptedPayload = JSON.stringify({ type: "postgres", config: parsed.data });
    } else if (type === "google_sheets") {
      const parsed = createGoogleSheetsSchema.safeParse(data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid input", details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      // Test Google Sheets connection before saving
      const connectionTest = await testGoogleSheetsConnection(parsed.data.accessToken);

      if (!connectionTest.success) {
        return NextResponse.json(
          { error: "Connection failed", details: connectionTest.error },
          { status: 400 }
        );
      }

      encryptedPayload = JSON.stringify({ type: "google_sheets", config: parsed.data });
    } else if (type === "webhook") {
      const parsed = createWebhookSchema.safeParse(data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid input", details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      // Test webhook URL before saving
      const connectionTest = await testWebhookConnection(parsed.data.url);

      if (!connectionTest.success) {
        return NextResponse.json(
          { error: "Connection failed", details: connectionTest.error },
          { status: 400 }
        );
      }

      encryptedPayload = JSON.stringify({ type: "webhook", config: parsed.data });
    } else {
      return NextResponse.json(
        { error: "Invalid credential type" },
        { status: 400 }
      );
    }

    const { encrypt } = await import("@/lib/integrations/encryption");
    const encrypted = encrypt(encryptedPayload);

    const credential = await prisma.credential.create({
      data: {
        name: data.name,
        type,
        payload: encrypted,
        userId: user.id,
      },
      select: {
        id: true,
        name: true,
        type: true,
        createdAt: true,
      },
    });

    return NextResponse.json(credential, { status: 201 });
  } catch (error) {
    console.error("Failed to create credential:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to create credential", details: errorMessage },
      { status: 500 }
    );
  }
}