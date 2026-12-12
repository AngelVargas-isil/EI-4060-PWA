import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { originIsAllowed } from "../../../lib/auth-cookie";
async function proxy(request, method) {
  if (method !== "GET" && !originIsAllowed(request)) return NextResponse.json({ mensaje: "Origen no permitido" }, { status: 403 });
  const token = (await cookies()).get("token")?.value;
  if (!token) return NextResponse.json({ mensaje: "Sesión requerida" }, { status: 401 });
  try {
    const body = method === "POST" ? await request.json() : undefined;
    const upstream = await fetch(`${process.env.API_URL.replace(/\\/$/, "")}/solicitudes`, {
      method, headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}), cache: "no-store"
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ mensaje: "No se pudo conectar con la API académica" }, { status: 502 });
  }
}
export async function GET(request) { return proxy(request, "GET"); }
export async function POST(request) { return proxy(request, "POST"); }
