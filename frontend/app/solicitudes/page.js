import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import SolicitudesClient from "@/components/SolicitudesClient";
export const dynamic = "force-dynamic";
export default async function SolicitudesPage() {
  const token=(await cookies()).get("token")?.value;
  if(!token) redirect("/login");
  try {
    const r=await fetch(`${process.env.API_URL?.replace(/\\/$/,"")}/auth/perfil`,{headers:{Authorization:`Bearer ${token}`},cache:"no-store"});
    if(!r.ok) redirect("/login");
    const data=await r.json();
    return <main className="main-container"><nav className="navbar"><h2>Gestión Académica</h2><a href="/">Inicio</a></nav><SolicitudesClient usuario={data.usuario}/></main>;
  } catch { redirect("/login"); }
}
