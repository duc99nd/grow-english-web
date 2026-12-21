import { fetchWithAuth } from '@/lib/fetch-with-auth';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(_request: NextRequest) {
  try {
    const data = (await fetchWithAuth('/api/community/categories')) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = (await fetchWithAuth('/api/community/categories', {
      method: 'POST',
      body: JSON.stringify(body),
    })) as unknown;
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
