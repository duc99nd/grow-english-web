// Admin mutations are unavailable in the standalone portfolio demo.
export function GET() {
  return Response.json({ error: 'Demo only' }, { status: 403 });
}
export function PUT() {
  return Response.json({ error: 'Demo only' }, { status: 403 });
}
export function DELETE() {
  return Response.json({ error: 'Demo only' }, { status: 403 });
}
