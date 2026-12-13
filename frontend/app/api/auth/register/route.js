import { NextResponse } from "next/server";
import { originIsAllowed, responseWithSession } from "../../../../lib/auth-cookie";
export async function POST(request) {
  if (!originIsAllowed(request)) return NextResponse.json({ mensaje: "Origen no permitido" }, { status: 403 });
  try {
    const { nombre, email, password } = await request.json();
    if (!nombre?.trim() || !email?.trim() || !password) return NextResponse.json({ mensaje: "Nombre, correo y contraseña son obligatorios" }, { status: 400 });
    if (password.length < 6) return NextResponse.json({ mensaje: "La contraseña debe tener al menos 6 caracteres" }, { status: 400 });
    if (!process.env.API_URL) throw new Error("Falta configurar API_URL");
    const upstream = await fetch(`${process.env.API_URL.replace(/\/+$/, "")}/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre: nombre.trim(), email: email.trim().toLowerCase(), password }), cache: "no-store" });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ mensaje: data.mensaje || data.errores?.join(", ") || "No se pudo registrar" }, { status: upstream.status });
    if (!data.token) throw new Error("La API no devolvió un JWT");
    return responseWithSession({ mensaje: data.mensaje, usuario: data.usuario }, data.token, 201);
  } catch {
    return NextResponse.json({ mensaje: "No se pudo completar el registro. Verifica la disponibilidad de Render." }, { status: 502 });
  }
}
