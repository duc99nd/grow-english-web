import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const { searchParams } = new URL(request.url);

  const skip = searchParams.get('skip') || '0';
  const take = searchParams.get('take') || '20';
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  try {
    // For admin, we fetch all posts including drafts via admin endpoint
    const url = new URL(`${API_URL}/admin/blog`);
    url.searchParams.set('skip', skip);
    url.searchParams.set('take', take);
    if (search) url.searchParams.set('search', search);
    if (status) url.searchParams.set('status', status);

    const response = await fetch(url.toString(), {
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch posts' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  const body = await request.json();

  try {
    const response = await fetch(`${API_URL}/api/blog`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to create post' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error creating blog post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
