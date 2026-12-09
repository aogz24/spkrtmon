 "use client";
import {useState} from "react";
import * as XLSX from "xlsx";
export default function AdminPage(){
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");
 const [logged,setLogged]=useState(false);const [progressFile,setProgressFile]=useState<File|null>(null);
 const [slsFile,setSlsFile]=useState<File|null>(null);const [msg,setMsg]=useState("");
 async function login(e:any){e.preventDefault();setMsg("Memeriksa akun...");
  const r=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
  const d=await r.json();if(!r.ok){setMsg(d.error||"Login gagal");return}setLogged(true);setMsg("Login admin berhasil.");
 }
 async function sheet(f:File){const b=await f.arrayBuffer();const w=XLSX.read(b,{type:"array"});return XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{defval:""});}
 const key=(o:any,k:string)=>Object.keys(o).find(x=>x.trim().toLowerCase()===k.toLowerCase());
 const get=(o:any,k:string)=>key(o,k)?o[key(o,k)!]: "";
 async function imp(){
  try{
   if(!progressFile){setMsg("Pilih Excel progres.");return}
   setMsg("Membaca file Excel...");
   const rows=await sheet(progressFile);
   const progress=rows.map((o:any)=>({username:String(get(o,"username")).trim(),email:String(get(o,"email")).trim(),role_name:String(get(o,"roleName")).trim(),region_code:String(get(o,"regionCode")).trim(),total:Number(get(o,"total"))||0,open:Number(get(o,"OPEN"))||0,draft:Number(get(o,"DRAFT"))||0,submitted_by_pencacah:Number(get(o,"SUBMITTED BY Pencacah"))||0,completed_by_pengawas:Number(get(o,"COMPLETED BY Pengawas"))||0,rejected_by_pengawas:Number(get(o,"REJECTED BY Pengawas"))||0})).filter((x:any)=>x.username&&x.region_code&&/petugas|pencacah/i.test(x.role_name));
   let sls:any[]=[];
   if(slsFile){const sr=await sheet(slsFile);sls=sr.map((o:any)=>({kode_wilayah:String(get(o,"kode_wilayah")||get(o,"regionCode")).trim(),nama_sls:String(get(o,"namasls")||get(o,"nama_sls")).trim(),kecamatan_code:String(get(o,"kecamatan_code")||"").trim()||null,kecamatan_name:String(get(o,"kecamatan_name")||get(o,"kecamatan")||"").trim()||null})).filter((x:any)=>x.kode_wilayah&&x.nama_sls)}
   const r=await fetch("/api/import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({progress,sls})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Impor gagal");setMsg(`Berhasil mengimpor ${d.count} baris progres.`);
  }catch(e:any){setMsg("Gagal: "+e.message)}
 }
 async function logout(){await fetch("/api/auth/logout",{method:"POST"});setLogged(false);setPassword("");setMsg("Anda telah keluar.")}
 return <main className="admin"><div className="adminbox"><a href="/" className="back">← Kembali ke dashboard publik</a><h1>Kelola Data FASIH</h1><p>Area khusus administrator. Impor Excel progres dan master SLS.</p>
 {!logged?<form onSubmit={login} className="form"><label>Email admin<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary">Masuk sebagai admin</button></form>:
 <section className="form"><div className="success">Login admin aktif</div><label>File Excel progres<input type="file" accept=".xlsx,.xls,.csv" onChange={e=>setProgressFile(e.target.files?.[0]||null)}/></label><small>Kolom: username, email, roleName, regionCode, total, OPEN, DRAFT, SUBMITTED BY Pencacah, COMPLETED BY Pengawas, REJECTED BY Pengawas.</small><label>Master SLS (opsional)<input type="file" accept=".xlsx,.xls,.csv" onChange={e=>setSlsFile(e.target.files?.[0]||null)}/></label><button className="primary" onClick={imp}>Impor ke database</button><button onClick={logout} className="secondary">Keluar</button></section>}
 {msg&&<div className="message">{msg}</div>}</div></main>
}