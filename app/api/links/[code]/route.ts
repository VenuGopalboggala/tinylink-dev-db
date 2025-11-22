// app/api/links/[code]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { codeParamSchema } from '@/lib/validation';

interface Context {
  params: {
    code: string;
  };
}

function validateCode(code: string): boolean {
  return codeParamSchema.safeParse(code).success;
}

// GET /api/links/:code - Stats for one code
export async function GET(req: Request, { params }: Context) {
  const code = params.code;

  if (!validateCode(code)) {
    return NextResponse.json({ error: 'Invalid short code format' }, { status: 400 });
  }

  const link = await prisma.link.findUnique({
    where: { shortCode: code },
  });

  if (!link) {
    return NextResponse.json({ error: 'Link not found' }, { status: 404 });
  }

  return NextResponse.json(link);
}

// DELETE /api/links/:code - Delete link
export async function DELETE(req: Request, { params }: Context) {
  const code = params.code;

  if (!validateCode(code)) {
    return NextResponse.json({ error: 'Invalid short code format' }, { status: 400 });
  }

  try {
    await prisma.link.delete({
      where: { shortCode: code },
    });
    
    return new NextResponse(null, { status: 204 }); // Success, No Content
  } catch (error) {
    // If the record wasn't found (P2025 error), it acts like a 404
    return NextResponse.json({ error: 'Link not found or failed to delete' }, { status: 404 });
  }
}