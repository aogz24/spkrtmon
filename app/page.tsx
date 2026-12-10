 "use client";
import {useEffect,useMemo,useState} from "react";
import * as XLSX from "xlsx";
type R=Record<string,any>;
const kec:Record<string,string>={"010":"SILAT HILIR","020":"SILAT HULU","030":"HULU GURUNG","040":"BUNUT HULU","050":"MENTEBAH","060":"BIKA","070":"KALIS","080":"PUTUSSIBAU SELATAN","090":"EMBALOH HILIR","100":"BUNUT HILIR","110":"BOYAN TANJUNG","120":"PENGKADAN","130":"JONGKONG","140":"SELIMBAU","150":"SUHAID","160":"SEBERUANG","170":"SEMITAU","210":"BATANG LUPAR","220":"EMBALOH HULU","230":"PUTUSSIBAU UTARA"};
const num=(r:R,k:string)=>Number(r?.[k]||0),fmt=(v:number)=>v.toLocaleString("id-ID"),pct=(a:number,b:number)=>b?Math.round(a/b*100):0;
const kecOf=(code:any)=>{const s=String(code||"");const c=s.startsWith("6108")?s.slice(4,7):"";return {kecamatan_code:c,kecamatan_name:kec[c]||"Belum dipetakan"}};
const sum=(a:R[])=>a.reduce((o,r)=>{for(const k of ["total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"])o[k]+=num(r,k);return o},{total:0,open:0,draft:0,submitted_by_pencacah:0,completed_by_pengawas:0,rejected_by_pengawas:0});
const statusName=(r:R)=>num(r,"rejected_by_pengawas")?"REJECTED":num(r,"completed_by_pengawas")?"COMPLETED":num(r,"submitted_by_pencacah")?"SUBMITTED":num(r,"draft")?"DRAFT":"OPEN";
export default function Home(){
 const [data,setData]=useState<{progress:R[],sls:R[]}>({progress:[],sls:[]});
 const [view,setView]=useState("sls"),[q,setQ]=useState(""),[k,setK]=useState(""),[st,setSt]=useState(""),[pet,setPet]=useState("");
 const [page,setPage]=useState(1),[size,setSize]=useState(10),[sort,setSort]=useState("kode_wilayah"),[dir,setDir]=useState<"asc"|"desc">("asc"),[loading,setLoading]=useState(true),[updated,setUpdated]=useState("");
 
async function load() {
  setLoading(true);

  try {
    const res = await fetch("/api/data", {
      cache: "no-store"
    });

    const d = await res.json();

    if (!res.ok) throw Error(d.error);

    setData(d);

    setUpdated(
      d.last_updated
        ? new Date(d.last_updated).toLocaleString("id-ID", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: "Asia/Jakarta"
          })
        : "Belum ada pembaruan"
    );

  } catch (e) {
    console.error(e);
    alert("Gagal memuat data. Periksa koneksi Supabase.");
  } finally {
    setLoading(false);
  }
}

 useEffect(()=>{load()},[]);
 const sls=useMemo(()=>{const map=new Map<string,R>();for(const s of data.sls){const rows=data.progress.filter(p=>String(p.region_code)===String(s.kode_wilayah));map.set(String(s.kode_wilayah),{...s,...kecOf(s.kode_wilayah),...sum(rows),petugas:rows.length})}for(const code of new Set(data.progress.map(p=>String(p.region_code))))if(!map.has(code)){const rows=data.progress.filter(p=>String(p.region_code)===code);map.set(code,{kode_wilayah:code,nama_sls:"SLS "+code,...kecOf(code),...sum(rows),petugas:rows.length})}return [...map.values()]},[data]);
 const kecRows=useMemo(()=>{const m=new Map<string,R>();for(const s of sls){const c=s.kecamatan_code||"000";if(!m.has(c))m.set(c,{kecamatan_code:c,kecamatan_name:s.kecamatan_name,...sum([]),jumlah_sls:0,petugas:0});const x=m.get(c)!;for(const f of ["total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"])x[f]+=num(s,f);x.jumlah_sls++;x.petugas+=num(s,"petugas")}return [...m.values()]},[sls]);
 const petugas=useMemo(()=>data.progress.map(r=>({...r,display_name:r.display_name||r.username||"Nama belum terdaftar",...kecOf(r.region_code)})),[data]);
 const total=sum(data.progress),totalSls=sls.length;
 let rows:R[]=view==="petugas"?petugas:view==="kecamatan"?kecRows:sls;
 rows=rows.filter(r=>{const hay=view==="petugas"?`${r.display_name} ${r.region_code}`:view==="kecamatan"?`${r.kecamatan_code} ${r.kecamatan_name}`:`${r.kode_wilayah} ${r.nama_sls} ${r.kecamatan_name}`;const search=hay.toLowerCase().includes(q.toLowerCase());const kecOK=!k||r.kecamatan_name===k;const petOK=!pet||r.display_name===pet;const statusOK=!st||(view==="petugas"?statusName(r)===st:(st==="OPEN"?num(r,"open")>0:st==="DRAFT"?num(r,"draft")>0:st==="SUBMITTED"?num(r,"submitted_by_pencacah")>0:st==="COMPLETED"?num(r,"completed_by_pengawas")>0:num(r,"rejected_by_pengawas")>0));return search&&kecOK&&petOK&&statusOK});
 const keys=view==="petugas"?["display_name","region_code","total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"]:view==="kecamatan"?["kecamatan_code","kecamatan_name","jumlah_sls","petugas","total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"]:["kode_wilayah","nama_sls","kecamatan_code","kecamatan_name","petugas","total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"];
 const headers=view==="petugas"?["Nama Petugas","Kode SLS","Kecamatan","Total","Open","Draft","Submit","Approve","Reject"]:view==="kecamatan"?["Kode Kecamatan","Kecamatan","Jumlah SLS","Petugas","Total","Open","Draft","Submit","Approve","Reject"]:["ID SLS","Wilayah","Kode Kecamatan","Kecamatan","Petugas","Total","Open","Draft","Submit","Approve","Reject"];
 rows=[...rows].sort((a,b)=>{const av=a[sort]??"",bv=b[sort]??"";const c=typeof av==="number"&&typeof bv==="number"?av-bv:String(av).localeCompare(String(bv),"id");return dir==="asc"?c:-c});
 const pages=Math.max(1,Math.ceil(rows.length/size)),shown=rows.slice((page-1)*size,page*size);
 function change(v:string){setView(v);setPage(1);setQ("");setK("");setSt("");setPet("");setSort(v==="sls"?"kode_wilayah":v==="kecamatan"?"kecamatan_code":"display_name")}
 function sortBy(key:string){setDir(sort===key?(dir==="asc"?"desc":"asc"):"asc");setSort(key);setPage(1)}
 function reset(){setQ("");setK("");setSt("");setPet("");setPage(1)}
 function exportExcel(){const ws=XLSX.utils.json_to_sheet(rows.map(r=>view==="petugas"?{"Nama Petugas":r.display_name,"Kode SLS":r.region_code,"Kecamatan":r.kecamatan_name,"Total":r.total,"Open":r.open,"Draft":r.draft,"Submit":r.submitted_by_pencacah,"Approve":r.completed_by_pengawas,"Reject":r.rejected_by_pengawas}:r));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"Monitoring");XLSX.writeFile(wb,"monitoring-spkrt.xlsx")}
 const options=Object.values(kec).sort();
 const pctApprove=pct(total.completed_by_pengawas,total.total);
 return <main className="app" id="dashboard">
  <header className="hero"><div className="brandmark">
  <img src="/logo.png" alt="Logo" />
</div><div className="brand"><h1>MONITORING SPKRT</h1><p>MONITORING Pemutakhiran · KAPUAS HULU </p></div><div className="sync"><span className="dot"/> {updated?`Sinkronisasi: ${updated}`:"Menyiapkan data..."}</div><div className="actions"><button onClick={()=>window.print()}>▤ Export PDF</button><button onClick={exportExcel} className="excel">↓ Export Excel</button><a href="/admin">Admin</a></div></header>
  <section className="stats">
   <article><label>Beban SLS</label><strong>{fmt(totalSls)}</strong><small>Wilayah terdaftar</small></article>
   <article><label>Total Assignment</label><strong>{fmt(total.total)}</strong><small>Target pendataan</small></article>
   <article className="purple"><label>Progress Pendataan</label><strong>{fmt(total.total)} <em>({pct(total.total,total.total)}%)</em></strong><small>Target teralokasi</small></article>
   <article className="blue"><label>Progress Submit</label><strong>{fmt(total.submitted_by_pencacah+total.completed_by_pengawas)} <em>({pct(total.submitted_by_pencacah+total.completed_by_pengawas,total.total)}%)</em></strong><small>Submit + approve</small></article>
   <article><label>Total Open</label><strong className="orangeText">{fmt(total.open)} <em>({pct(total.open,total.total)}%)</em></strong><small>Belum dikerjakan</small></article>
   <article><label>Total Draft</label><strong className="amber">{fmt(total.draft)} <em>({pct(total.draft,total.total)}%)</em></strong><small>Dalam proses</small></article>
   <article className="blue"><label>Total Submit</label><strong>{fmt(total.submitted_by_pencacah)} <em>({pct(total.submitted_by_pencacah,total.total)}%)</em></strong><small>Oleh petugas</small></article>
   <article className="red"><label>Total Reject</label><strong>{fmt(total.rejected_by_pengawas)} <em>({pct(total.rejected_by_pengawas,total.total)}%)</em></strong><small>Perlu perbaikan</small></article>
   <article className="green"><label>Total Approve</label><strong>{fmt(total.completed_by_pengawas)} <em>({pctApprove}%)</em></strong><small>Disetujui pengawas</small></article>
  </section>
  <section className="workspace">
   <nav className="tabs"><button className={view==="sls"?"active":""} onClick={()=>change("sls")}>☷　Monitoring SLS</button><button className={view==="kecamatan"?"active":""} onClick={()=>change("kecamatan")}>⌖　Monitoring Kecamatan</button><button className={view==="petugas"?"active":""} onClick={()=>change("petugas")}>♟　Petugas</button></nav>
   <div className="filters"><input value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder={view==="petugas"?"Cari nama petugas atau kode SLS...":"Cari ID SLS, wilayah, atau kecamatan..."}/><select value={st} onChange={e=>{setSt(e.target.value);setPage(1)}}><option value="">Semua Status</option>{["OPEN","DRAFT","SUBMITTED","COMPLETED","REJECTED"].map(x=><option key={x} value={x}>{x}</option>)}</select><select value={k} onChange={e=>{setK(e.target.value);setPage(1)}}><option value="">Semua Kecamatan</option>{options.map(x=><option key={x}>{x}</option>)}</select>{view==="petugas"&&<select value={pet} onChange={e=>{setPet(e.target.value);setPage(1)}}><option value="">Semua Petugas</option>{[...new Set(petugas.map(x=>x.display_name))].sort().map(x=><option key={x}>{x}</option>)}</select>}<button className="reset" onClick={reset}>↻ Reset Filter</button></div>
   <div className="tablebox"><div className="tabletitle"><div><h2>{view==="sls"?"Detail SLS":view==="kecamatan"?"Progress Kecamatan":"Daftar Petugas"}</h2><p>Gunakan judul kolom untuk mengurutkan data</p></div><span>{fmt(rows.length)} baris data</span></div><div className="scroll"><table><thead><tr>{headers.map((h,i)=><th key={h} onClick={()=>sortBy(keys[i])}>{h} <span>{sort===keys[i]?(dir==="asc"?"↑":"↓"):"↕"}</span></th>)}</tr></thead><tbody>{loading?<tr><td colSpan={headers.length} className="empty">Memuat data...</td></tr>:shown.length===0?<tr><td colSpan={headers.length} className="empty">Tidak ada data yang cocok dengan filter.</td></tr>:shown.map((r,i)=><tr key={`${r.region_code||r.kode_wilayah||r.kecamatan_code}-${i}`}>{view==="petugas"?<><td><b>{r.display_name}</b></td><td>{r.region_code}</td><td>{r.kecamatan_name}</td><td>{fmt(num(r,"total"))}</td><td className="orangeText">{fmt(num(r,"open"))}</td><td className="amber">{fmt(num(r,"draft"))}</td><td className="blueText">{fmt(num(r,"submitted_by_pencacah"))}</td><td className="greenText">{fmt(num(r,"completed_by_pengawas"))}</td><td className="redText">{fmt(num(r,"rejected_by_pengawas"))}</td></>:view==="kecamatan"?<><td>{r.kecamatan_code}</td><td><b>{r.kecamatan_name}</b></td><td>{fmt(num(r,"jumlah_sls"))}</td><td>{fmt(num(r,"petugas"))}</td><td>{fmt(num(r,"total"))}</td><td>{fmt(num(r,"open"))}</td><td>{fmt(num(r,"draft"))}</td><td>{fmt(num(r,"submitted_by_pencacah"))}</td><td>{fmt(num(r,"completed_by_pengawas"))}</td><td>{fmt(num(r,"rejected_by_pengawas"))}</td></>:<><td><b className="code">{r.kode_wilayah}</b></td><td><b>{r.nama_sls}</b></td><td>{r.kecamatan_code||"—"}</td><td>{r.kecamatan_name}</td><td>{fmt(num(r,"petugas"))}</td><td>{fmt(num(r,"total"))}</td><td>{fmt(num(r,"open"))}</td><td>{fmt(num(r,"draft"))}</td><td>{fmt(num(r,"submitted_by_pencacah"))}</td><td>{fmt(num(r,"completed_by_pengawas"))}</td><td>{fmt(num(r,"rejected_by_pengawas"))}</td></>}</tr>)}</tbody></table></div><footer className="pager"><div><select value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}><option value={10}>10 Baris</option><option value={25}>25 Baris</option><option value={50}>50 Baris</option><option value={100}>100 Baris</option></select><span>Menampilkan {rows.length?(page-1)*size+1:0}–{Math.min(page*size,rows.length)} dari {fmt(rows.length)} baris</span></div><div className="pages"><button disabled={page===1} onClick={()=>setPage(page-1)}>‹</button><span>{page} / {pages}</span><button disabled={page===pages} onClick={()=>setPage(page+1)}>›</button></div></footer></div>
  </section>
  <div className="footnote">MONITORING SPKRT · KABUPATEN KAPUAS HULU · DATA DIPERBARUI DARI SUPABASE</div>
 </main>
}