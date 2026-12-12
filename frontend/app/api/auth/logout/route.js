import { NextResponse } from "next/server";
import { clearSession, originIsAllowed } from "../../../../lib/auth-cookie";
export async function POST(request) {
  if (!originIsAllowed(request)) return NextResponse.json({ mensaje: "Origen no permitido" }, { status: 403 });
  return clearSession(NextResponse.json({ mensaje: "Sesión cerrada" }));
}
