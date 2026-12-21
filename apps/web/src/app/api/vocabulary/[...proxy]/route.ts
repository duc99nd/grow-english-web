import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Proxy all vocabulary nested requests (ids, slugs, progress, start etc.)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const authHeader = request.headers.get('Authorization');
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();

  const { proxy } = await params;

  // Construct path from proxy segments
  // e.g. /api/vocabulary/english-idioms -> proxy=['english-idioms'] -> /api/vocabulary/english-idioms
  // e.g. /api/vocabulary/sets/english-idioms/progress -> proxy=['sets','english-idioms','progress']
  const path = proxy ? proxy.join('/') : '';

  try {
    const response = await fetch(`${API_URL}/api/vocabulary/${path}?${queryString}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    if (!response.ok) {
      // Pass through error status
      return NextResponse.json(
        { message: 'Request failed', status: response.status },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ proxy: string[] }> }
) {
  const authHeader = request.headers.get('Authorization');
  const { proxy } = await params;
  const path = proxy ? proxy.join('/') : '';

  try {
    const body = await request.json().catch(() => ({}));

    const response = await fetch(`${API_URL}/api/vocabulary/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
