import { createClient } from "@supabase/supabase-js";
export function supabaseAdmin(){
  const url=process.env.SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) throw new Error("Environment Supabase server belum dikonfigurasi.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export function adminEmails(){return (process.env.ADMIN_EMAILS||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean)}