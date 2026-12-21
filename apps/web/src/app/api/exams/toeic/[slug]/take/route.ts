import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const authHeader = request.headers.get('Authorization');
  const { slug } = await params;

  try {
    const response = await fetch(`${API_URL}/api/exams/toeic/${slug}/take`, {
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to load test' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error loading TOEIC test:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authHeader = request.headers.get('Authorization');
  const { slug } = await params;
  const body = await request.json();

  try {
    const response = await fetch(`${API_URL}/api/exams/toeic/${slug}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to submit' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error submitting TOEIC test:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
