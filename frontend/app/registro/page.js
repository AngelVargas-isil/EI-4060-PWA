import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";
export default function RegistroPage() { return <main className="login-container"><div><RegisterForm/><p className="auth-link"><Link href="/login">Ya tengo cuenta · Iniciar sesión</Link></p></div></main>; }
