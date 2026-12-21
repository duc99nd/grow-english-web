import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Proxy all gamification requests
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const authHeader = request.headers.get('Authorization');
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();

  const { proxy } = await params;

  // Construct path from proxy segments
  // e.g. /api/gamification/stats -> params.proxy = ['stats']
  const path = proxy ? proxy.join('/') : '';

  try {
    const response = await fetch(`${API_URL}/api/gamification/${path}?${queryString}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
