import { type NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { entryId, isCorrect } = body;

    // Forward to backend API
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

    const response = await fetch(`${API_URL}/api/vocabulary/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Include auth token if available
        ...(req.headers.get('authorization') && {
          Authorization: req.headers.get('authorization') as string,
        }),
      },
      body: JSON.stringify({ entryId, isCorrect }),
    });

    if (!response.ok) {
      throw new Error('Failed to record progress');
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Progress API error:', error);
    return NextResponse.json({ error: 'Failed to record progress' }, { status: 500 });
  }
}
