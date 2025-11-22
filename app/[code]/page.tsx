// app/[code]/page.tsx
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { codeParamSchema } from '@/lib/validation';

// Must run dynamically on the server to handle the 302 redirect and database write
export const dynamic = 'force-dynamic';

interface RedirectPageProps {
  params: {
    code: string;
  };
}

export default async function RedirectPage({ params }: RedirectPageProps) {
  const code = params.code;

  // 1. Validate Code
  if (codeParamSchema.safeParse(code).success === false) {
    return notFound(); // 404
  }

  // 2. Find Link
  const link = await prisma.link.findUnique({
    where: { shortCode: code },
  });

  if (!link) {
    return notFound(); // 404
  }

  // 3. Update Stats (Transactional Update)
  try {
    await prisma.link.update({
      where: { shortCode: code },
      data: {
        totalClicks: { increment: 1 },
        lastClicked: new Date(),
      },
    });
  } catch (error) {
    console.error(`Failed to update click count for ${code}:`, error);
  }

  // 4. Perform HTTP 302 Redirect
  redirect(link.targetUrl); 
}