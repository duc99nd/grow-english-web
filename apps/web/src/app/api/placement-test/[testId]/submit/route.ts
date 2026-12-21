import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function POST(request: Request, { params }: { params: Promise<{ testId: string }> }) {
  try {
    const { testId } = await params;
    const cookieStore = await cookies();
    const authToken = cookieStore.get('authToken')?.value;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const body = await request.json();

    const response = await fetch(`${API_URL}/api/placement-test/${testId}/submit`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      return Response.json(error, { status: response.status });
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error('Failed to submit answer:', error);
    return Response.json({ error: 'Failed to submit answer' }, { status: 500 });
  }
}
