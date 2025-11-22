// app/api/healthz/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  // Returns status 200 and required fields
  return NextResponse.json({
    ok: true,
    version: '1.0',
    uptime: process.uptime().toFixed(2) + ' seconds',
  }, { status: 200 });
}