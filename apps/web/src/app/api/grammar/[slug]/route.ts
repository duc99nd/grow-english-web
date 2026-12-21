import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// GET /api/grammar/[slug] - Get grammar topic with lessons
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const authHeader = request.headers.get('Authorization');
  const { slug } = await params;

  try {
    const response = await fetch(`${API_URL}/api/grammar/${slug}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error fetching grammar topic:', error);
    return NextResponse.json({ error: 'Failed to fetch grammar topic' }, { status: 500 });
  }
}

// PATCH /api/grammar/[slug] - Update grammar topic
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authHeader = request.headers.get('Authorization');
  const { slug } = await params;

  try {
    const body = await request.json();
    const response = await fetch(`${API_URL}/api/grammar/${slug}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error updating grammar topic:', error);
    return NextResponse.json({ error: 'Failed to update grammar topic' }, { status: 500 });
  }
}

// DELETE /api/grammar/[slug] - Delete grammar topic
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authHeader = request.headers.get('Authorization');
  const { slug } = await params;

  try {
    const response = await fetch(`${API_URL}/api/grammar/${slug}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    if (response.status === 204) {
      return NextResponse.json({ message: 'Grammar topic deleted successfully' });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error deleting grammar topic:', error);
    return NextResponse.json({ error: 'Failed to delete grammar topic' }, { status: 500 });
  }
}
