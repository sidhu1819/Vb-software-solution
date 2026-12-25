export function GET() {
  return Response.json({
    ok: true,
    service: "VB Software Solutions API",
    message: "This is the backend API. The website runs on the frontend site.",
    health: "/api/health",
  });
}
