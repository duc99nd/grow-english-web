import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function GET(_request: Request, { params }: { params: Promise<{ testId: string }> }) {
  try {
    const { testId } = await params;
    const cookieStore = await cookies();
    const authToken = cookieStore.get('authToken')?.value;

    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_URL}/api/placement-test/${testId}/result`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      return Response.json(error, { status: response.status });
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error('Failed to get test result:', error);
    return Response.json({ error: 'Failed to get result' }, { status: 500 });
  }
}
