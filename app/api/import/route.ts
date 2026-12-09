import {NextResponse} from "next/server";
import {currentAdmin} from "@/lib/auth";
import {supabaseAdmin} from "@/lib/supabase";
export const runtime="nodejs";
export async function POST(req:Request){
 const admin=await currentAdmin();
 if(!admin)return NextResponse.json({error:"Akses admin diperlukan."},{status:401});
 try{
  const body=await req.json();const db=supabaseAdmin();
  if(Array.isArray(body.sls)&&body.sls.length){
   const {error}=await db.from("wilayah_sls").upsert(body.sls,{onConflict:"kode_wilayah"});
   if(error)throw error;
  }
  if(!Array.isArray(body.progress)||!body.progress.length)
   return NextResponse.json({error:"Tidak ada baris progres untuk diimpor."},{status:400});
  const {error}=await db.from("monitoring_progress").upsert(body.progress,{onConflict:"username,region_code"});
  if(error)throw error;
  return NextResponse.json({ok:true,count:body.progress.length,admin});
 }catch(e:any){return NextResponse.json({error:e.message},{status:400})}
}