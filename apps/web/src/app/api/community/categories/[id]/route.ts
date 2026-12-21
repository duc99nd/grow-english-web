import { fetchWithAuth } from '@/lib/fetch-with-auth';
import { type NextRequest, NextResponse } from 'next/server';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = (await fetchWithAuth(`/api/community/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    })) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = (await fetchWithAuth(`/api/community/categories/${id}`, {
      method: 'DELETE',
    })) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
