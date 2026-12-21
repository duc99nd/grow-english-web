import { fetchWithAuth } from '@/lib/fetch-with-auth';
import { type NextRequest, NextResponse } from 'next/server';

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = (await fetchWithAuth(`/api/community/posts/${id}/bookmark`, {
      method: 'POST',
    })) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to bookmark post' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = (await fetchWithAuth(`/api/community/posts/${id}/bookmark`, {
      method: 'DELETE',
    })) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to remove bookmark' }, { status: 500 });
  }
}
