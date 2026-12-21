import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');

  if (!authHeader) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const response = await fetch(`${API_URL}/api/users/streak/freeze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(
        { error: error.message || 'Failed to use streak freeze' },
        { status: response.status }
      );
    }

    // If status is 204 No Content, return success immediately
    if (response.status === 204) {
      return NextResponse.json({ success: true });
    }

    // Check content length to avoid JSON parse error on empty string
    const text = await response.text();
    const data = text ? JSON.parse(text) : { success: true };
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error using streak freeze:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
