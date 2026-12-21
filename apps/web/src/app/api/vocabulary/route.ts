import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// GET /api/vocabulary - List vocabulary sets
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();

  try {
    const response = await fetch(`${API_URL}/api/vocabulary?${queryString}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error fetching vocabulary sets:', error);
    return NextResponse.json({ error: 'Failed to fetch vocabulary sets' }, { status: 500 });
  }
}

// POST /api/vocabulary - Create vocabulary set
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');

  try {
    const body = await request.json();
    const response = await fetch(`${API_URL}/api/vocabulary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error creating vocabulary set:', error);
    return NextResponse.json({ error: 'Failed to create vocabulary set' }, { status: 500 });
  }
}
