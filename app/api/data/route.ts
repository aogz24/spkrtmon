import {NextResponse} from "next/server";
import {supabaseAdmin} from "@/lib/supabase";
import names from "@/data/petugas.json";
export const dynamic="force-dynamic";
export async function GET(){
 try{
  const db=supabaseAdmin();
  const [p,s]=await Promise.all([
   db.from("monitoring_progress").select("username,email,role_name,region_code,total,open,draft,submitted_by_pencacah,completed_by_pengawas,rejected_by_pengawas,updated_at").order("username"),
   db.from("wilayah_sls").select("kode_wilayah,nama_sls,kecamatan_code,kecamatan_name").order("kode_wilayah")
  ]);
  if(p.error)throw p.error;if(s.error)throw s.error;
  const progress=(p.data||[]).filter(r=>/petugas|pencacah/i.test(r.role_name||"")).map(r=>{
   const email=String(r.email||"").trim().toLowerCase();
   const {email:privateEmail,...safe}=r as any;
   return {...safe,display_name:(names as Record<string,string>)[email]||r.username||"Nama belum terdaftar"};
  });
  return NextResponse.json({progress,sls:s.data||[]},{headers:{"Cache-Control":"no-store"}});
 }catch(e:any){return NextResponse.json({error:e.message},{status:500})}
}