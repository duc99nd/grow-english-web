import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// GET /api/grammar - List all grammar topics
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();

  try {
    const response = await fetch(`${API_URL}/api/grammar?${queryString}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error fetching grammar topics:', error);
    return NextResponse.json({ error: 'Failed to fetch grammar topics' }, { status: 500 });
  }
}

// POST /api/grammar - Create new grammar topic
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');

  try {
    const body = await request.json();
    const response = await fetch(`${API_URL}/api/grammar`, {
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
    console.error('Error creating grammar topic:', error);
    return NextResponse.json({ error: 'Failed to create grammar topic' }, { status: 500 });
  }
}
