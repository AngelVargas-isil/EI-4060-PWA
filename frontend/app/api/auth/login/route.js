import { NextResponse } from "next/server";
import { logger } from "../../../../lib/logger";
import { originIsAllowed, responseWithSession } from "../../../../lib/auth-cookie";
export async function POST(request) {
    if (!originIsAllowed(request)) {
        return NextResponse.json(
            { mensaje: "Origen no permitido" },
            { status: 403 }
        );
    }
    try {
    const { email, password } = await request.json();
    if (!email || !password) return NextResponse.json({ mensaje: "Email y contraseña son obligatorios" }, { status: 400 });
    if (!process.env.API_URL) throw new Error("Falta configurar API_URL");
    const response = await fetch(`${process.env.API_URL.replace(/\/+$/, "")}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }), cache: "no-store" });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ mensaje: data.mensaje || "Error al iniciar sesión" }, { status: response.status });
    if (!data.token) throw new Error("La API no devolvió un JWT");
    logger.info("Login: sesión creada");
    return responseWithSession({ mensaje: data.mensaje, usuario: data.usuario }, data.token);
  } catch (error) {
    logger.error("Login: error", error.message);
    return NextResponse.json({ mensaje: "No se pudo completar el inicio de sesión. Verifica API_URL y la disponibilidad de Render." }, { status: 502 });
  }
}
