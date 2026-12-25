const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

export function GET() {
  const auth = Boolean(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  ) && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY);
  const email = Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM);
  return Response.json({ ok: true, service: "vb-api", auth, email }, { headers });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers });
}
