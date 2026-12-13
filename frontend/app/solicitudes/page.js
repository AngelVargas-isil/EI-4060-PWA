import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import SolicitudesClient from "@/components/SolicitudesClient";
export const dynamic = "force-dynamic";
export default async function SolicitudesPage() {
    const token = (await cookies()).get("token")?.value;
    if (!token) {
        redirect("/login");
    }
    const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
    if (!apiUrl) {
        throw new Error("Falta configurar API_URL en el frontend");
    }
    let response;
    try {
        response = await fetch(`${apiUrl}/auth/perfil`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            cache: "no-store"
        });
    } catch (error) {
        console.error("Error consultando el perfil:", error);
        throw new Error("No se pudo conectar con el servidor de autenticación");
    }
    if (response.status === 401) {
        redirect("/login");
    }
    if (!response.ok) {
        console.error("Error al verificar perfil:", response.status);
        throw new Error(`Error al verificar la sesión: ${response.status}`);
    }
    const data = await response.json();
    if (!data?.usuario) {
        throw new Error("No se recibieron los datos del usuario");
    }
    return (
        <main className="main-container">
            <nav className="navbar">
                <h2>Gestión Académica</h2>
                <a href="/">Inicio</a>
            </nav>
            <SolicitudesClient usuario={data.usuario} />
        </main>
    );
}
