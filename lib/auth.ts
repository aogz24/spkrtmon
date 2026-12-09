import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
const COOKIE="fasih_admin_session";
const secret=()=>process.env.SUPABASE_SERVICE_ROLE_KEY||"";
export function signSession(email:string){
 const payload=Buffer.from(JSON.stringify({email,exp:Date.now()+8*60*60*1000})).toString("base64url");
 const sig=createHmac("sha256",secret()).update(payload).digest("base64url");
 return payload+"."+sig;
}
export function verifySession(token:string){
 try{
  const [payload,sig]=token.split(".");
  const expected=createHmac("sha256",secret()).update(payload).digest();
  const actual=Buffer.from(sig,"base64url");
  if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return null;
  const data=JSON.parse(Buffer.from(payload,"base64url").toString());
  if(data.exp<Date.now())return null;
  return data.email as string;
 }catch{return null}
}
export async function currentAdmin(){
 const jar=await cookies();const token=jar.get(COOKIE)?.value;
 if(!token)return null;
 const email=verifySession(token);
 if(!email)return null;
 const allowed=(process.env.ADMIN_EMAILS||"").split(",").map(x=>x.trim().toLowerCase());
 return allowed.includes(email.toLowerCase())?email:null;
}
export const sessionCookieName=COOKIE;