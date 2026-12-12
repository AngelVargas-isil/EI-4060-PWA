"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function RegisterForm() {
  const router = useRouter();
  const [nombre, setNombre] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre, email, password }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.mensaje || "No se pudo registrar");
      router.replace("/solicitudes"); router.refresh();
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  return <form className="login-form" onSubmit={submit}><h2>Crear cuenta de estudiante</h2>
    <label>Nombre completo<input autoComplete="name" value={nombre} onChange={e=>setNombre(e.target.value)} required maxLength={100}/></label>
    <label>Correo electrónico<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
    <label>Contraseña (mínimo 6 caracteres)<input type="password" autoComplete="new-password" minLength={6} value={password} onChange={e=>setPassword(e.target.value)} required/></label>
    <button disabled={loading}>{loading ? "Registrando..." : "Registrarme"}</button>{error && <p className="error" role="alert">{error}</p>}
    <p className="muted">El registro público crea únicamente cuentas con rol estudiante.</p>
  </form>;
}
