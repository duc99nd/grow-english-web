import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// GET /api/grammar/topics/[topicSlug]/lessons/[lessonSlug]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ topicSlug: string; lessonSlug: string }> }
) {
  const authHeader = request.headers.get('Authorization');
  const { topicSlug, lessonSlug } = await params;

  try {
    const response = await fetch(
      `${API_URL}/api/grammar/topics/${topicSlug}/lessons/${lessonSlug}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...(authHeader ? { Authorization: authHeader } : {}),
        },
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error fetching grammar lesson:', error);
    return NextResponse.json({ error: 'Failed to fetch grammar lesson' }, { status: 500 });
  }
}
