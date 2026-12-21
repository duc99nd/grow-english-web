// Admin mutations are unavailable in the standalone portfolio demo.
export function GET() {
  return Response.json({ error: 'Demo only' }, { status: 403 });
}
export function POST() {
  return Response.json({ error: 'Demo only' }, { status: 403 });
}
