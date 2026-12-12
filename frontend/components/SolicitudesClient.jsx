"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
async function api(url, options={}) {
  const r=await fetch(url,{...options,headers:{...(options.body?{"Content-Type":"application/json"}:{}),...(options.headers||{})},cache:"no-store"});
  const d=await r.json(); if(!r.ok) throw new Error(d.mensaje||"Error en la operación"); return d;
}
export default function SolicitudesClient({ usuario }) {
  const router=useRouter(); const [items,setItems]=useState([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  const [curso,setCurso]=useState(""); const [descripcion,setDescripcion]=useState("");
  const [editing,setEditing]=useState(""); const [editCurso,setEditCurso]=useState(""); const [editDesc,setEditDesc]=useState("");
  const admin=usuario?.rol==="admin";
  async function load(){setLoading(true);setError("");try{const d=await api("/api/solicitudes");setItems(d.solicitudes||[]);}catch(e){setError(e.message);if(e.message==="Sesión requerida")router.replace("/login");}finally{setLoading(false);}}
  useEffect(()=>{load();},[]);
  async function create(e){e.preventDefault();setError("");try{await api("/api/solicitudes",{method:"POST",body:JSON.stringify({curso,descripcion})});setCurso("");setDescripcion("");await load();}catch(e){setError(e.message);}}
  function startEdit(s){setEditing(s._id);setEditCurso(s.curso);setEditDesc(s.descripcion);}
  async function save(id){try{await api(`/api/solicitudes/${id}`,{method:"PUT",body:JSON.stringify({curso:editCurso,descripcion:editDesc})});setEditing("");await load();}catch(e){setError(e.message);}}
  async function changeState(id,estado){try{await api(`/api/solicitudes/${id}`,{method:"PATCH",body:JSON.stringify({estado})});await load();}catch(e){setError(e.message);}}
  async function remove(id){if(!confirm("¿Eliminar definitivamente esta solicitud?"))return;try{await api(`/api/solicitudes/${id}`,{method:"DELETE"});await load();}catch(e){setError(e.message);}}
  async function logout(){await fetch("/api/auth/logout",{method:"POST"});router.replace("/login");router.refresh();}
  return <section className="requests-wrap">
    <div className="requests-header"><div><h1>Solicitudes académicas</h1><p>Sesión: {usuario?.nombre} · Rol: {usuario?.rol}</p></div><button className="btn-muted" onClick={logout}>Cerrar sesión</button></div>
    {!admin&&<form className="request-form" onSubmit={create}><h2>Nueva solicitud</h2><label>Curso<input value={curso} onChange={e=>setCurso(e.target.value)} required maxLength={120}/></label><label>Descripción<textarea value={descripcion} onChange={e=>setDescripcion(e.target.value)} required rows={3} maxLength={2000}/></label><button>Enviar solicitud</button></form>}
    {error&&<p className="error" role="alert">{error}</p>}{loading?<p>Cargando solicitudes…</p>:items.length===0?<p>No hay solicitudes registradas.</p>:<div className="request-list">{items.map(s=><article className="request-card" key={s._id}>
      {editing===s._id?<><label>Curso<input value={editCurso} onChange={e=>setEditCurso(e.target.value)} required/></label><label>Descripción<textarea value={editDesc} onChange={e=>setEditDesc(e.target.value)} required rows={3}/></label><div className="actions-row"><button onClick={()=>save(s._id)}>Guardar cambios</button><button className="btn-muted" onClick={()=>setEditing("")}>Cancelar</button></div></>:<>
      <div className="card-title"><h2>{s.curso}</h2><span className={`status status-${(s.estado||"Pendiente").toLowerCase().replace(/\s/g,"-")}`}>{s.estado}</span></div><p>{s.descripcion}</p><small>Alumno: {s.alumno||s.usuario?.nombre||"—"} · {s.fechaCreacion?new Date(s.fechaCreacion).toLocaleString("es-PE"):""}</small>
      <div className="actions-row">{(admin||s.estado==="Pendiente")&&<button className="btn-muted" onClick={()=>startEdit(s)}>Editar</button>}
      {admin&&<><label className="inline-label">Estado<select value={s.estado} onChange={e=>changeState(s._id,e.target.value)}><option>Pendiente</option><option>En revisión</option><option>Aprobada</option><option>Rechazada</option></select></label><button className="btn-danger" onClick={()=>remove(s._id)}>Eliminar</button></>}</div></>}
    </article>)}</div>}
    <button className="btn-muted refresh" onClick={load}>Actualizar listado</button>
  </section>;
}
