import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { originIsAllowed } from "../../../../lib/auth-cookie";
async function proxy(request, context, method) {
  if (method !== "GET" && !originIsAllowed(request)) return NextResponse.json({ mensaje: "Origen no permitido" }, { status: 403 });
  const token = (await cookies()).get("token")?.value;
  if (!token) return NextResponse.json({ mensaje: "Sesión requerida" }, { status: 401 });
  try {
    const { id } = await context.params;
    const body = ["PUT", "PATCH"].includes(method) ? await request.json() : undefined;
    const upstream = await fetch(`${process.env.API_URL.replace(/\/+$/, "")}/solicitudes/${encodeURIComponent(id)}`, {
      method, headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}), cache: "no-store"
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ mensaje: "No se pudo conectar con la API académica" }, { status: 502 });
  }
}
export async function GET(request, context) { return proxy(request, context, "GET"); }
export async function PUT(request, context) { return proxy(request, context, "PUT"); }
export async function PATCH(request, context) { return proxy(request, context, "PATCH"); }
export async function DELETE(request, context) { return proxy(request, context, "DELETE"); }
