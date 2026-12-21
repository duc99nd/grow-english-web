import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: Date.now(),
      env: process.env.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
    },
    { status: 200 }
  );
}
