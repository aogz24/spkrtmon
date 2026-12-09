import {NextResponse} from "next/server";
import {adminEmails} from "@/lib/supabase";
import {signSession,sessionCookieName} from "@/lib/auth";
export async function POST(req:Request){
 const {email,password}=await req.json();
 const normalized=String(email||"").trim().toLowerCase();
 const emails=adminEmails();
 if(!emails.includes(normalized)||!process.env.ADMIN_PASSWORD||password!==process.env.ADMIN_PASSWORD)
   return NextResponse.json({error:"Email atau password admin tidak valid."},{status:401});
 const res=NextResponse.json({ok:true});
 res.cookies.set(sessionCookieName,signSession(normalized),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:8*60*60});
 return res;
}