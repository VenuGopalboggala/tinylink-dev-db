// app/api/links/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createLinkSchema } from '@/lib/validation';
import { z } from 'zod';
import { Link } from '@prisma/client';

// Helper function to generate a random 7-character alphanumeric code
const generateShortCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 7; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// GET /api/links - List all links
export async function GET() {
  try {
    const links: Link[] = await prisma.link.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(links);
  } catch (error) {
    console.error('Error listing links:', error);
    return NextResponse.json({ error: 'Failed to retrieve links' }, { status: 500 });
  }
}

// POST /api/links - Create link (409 if code exists)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = createLinkSchema.parse(body);

    let shortCode = validatedData.shortCode || generateShortCode();

    const existingLink = await prisma.link.findUnique({
      where: { shortCode },
    });

    if (existingLink) {
      return NextResponse.json({
        error: `The code '${shortCode}' is already in use. Custom codes must be unique.`
      }, { status: 409 }); // 409 Conflict required by spec
    }

    const newLink: Link = await prisma.link.create({
      data: {
        shortCode,
        targetUrl: validatedData.targetUrl,
      },
    });

    return NextResponse.json(newLink, { status: 201 }); // 201 Created

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation Error', details: error.flatten() }, { status: 400 });
    }
    console.error('Error creating link:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}