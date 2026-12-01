import { APP_NAME, APP_STAGE } from "@/lib/config/company";

// Simple "is the app alive?" check. It deliberately exposes no secrets or settings.
export async function GET() {
  return Response.json({
    status: "ok",
    app: APP_NAME,
    stage: APP_STAGE,
    time: new Date().toISOString(),
  });
}
