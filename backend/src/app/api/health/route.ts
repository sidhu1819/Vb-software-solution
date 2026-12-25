const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

export function GET() {
  return Response.json({ ok: true, service: "vb-api" }, { headers });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers });
}
