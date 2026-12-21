import { fetchWithAuth } from '@/lib/fetch-with-auth';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const searchParams = _request.nextUrl.searchParams;
  const queryString = searchParams.toString();

  try {
    const { id } = await params;
    const data = (await fetchWithAuth(
      `/api/community/posts/${id}/comments?${queryString}`
    )) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = (await fetchWithAuth(`/api/community/posts/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify(body),
    })) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}
