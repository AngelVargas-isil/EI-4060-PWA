import { NextResponse } from "next/server";
export function responseWithSession(data, token, status = 200) {
  const response = NextResponse.json(data, { status });
  response.cookies.set("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 });
  return response;
}
export function clearSession(response) {
  response.cookies.set("token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
export function originIsAllowed(request) {
    const origin = request.headers.get("origin");
    const expectedOrigin = new URL(request.url).origin;
    const fetchSite = request.headers.get("sec-fetch-site");

    // Rechazar solicitudes sin origen o de otro dominio.
    if (!origin || origin !== expectedOrigin) {
        return false;
    }

    // Rechazar solicitudes identificadas como cross-site.
    if (fetchSite && fetchSite !== "same-origin") {
        return false;
    }

    return true;
}
