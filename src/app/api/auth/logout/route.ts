import { buildSessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/auth";
import { jsonOk } from "@/lib/api-response";

export async function POST() {
  const response = jsonOk({ loggedOut: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", buildSessionCookieOptions(0));
  return response;
}
