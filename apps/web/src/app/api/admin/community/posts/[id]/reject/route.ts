import { fetchWithAuth } from '@/lib/fetch-with-auth';
import { type NextRequest, NextResponse } from 'next/server';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = (await fetchWithAuth(`/admin/community/posts/${id}/reject`, {
      method: 'PUT',
      body: JSON.stringify(body),
    })) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to reject post' }, { status: 500 });
  }
}
