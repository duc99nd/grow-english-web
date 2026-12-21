import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function GET(request: NextRequest, { params }: { params: Promise<{ word: string }> }) {
  const { word } = await params;
  const { searchParams } = new URL(request.url);
  const withAudio = searchParams.get('withAudio') || 'true';

  try {
    const response = await fetch(
      `${API_URL}/translation/lookup/${encodeURIComponent(word)}?withAudio=${withAudio}`,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      return NextResponse.json({ error: 'Word not found' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Dictionary lookup error:', error);
    return NextResponse.json({ error: 'Failed to lookup word' }, { status: 500 });
  }
}
