 "use client";
import {useEffect,useMemo,useState} from "react";
import * as XLSX from "xlsx";
type R=Record<string,any>;
const eligibleHeaders = ["Kab/Kota","Kecamatan","Desa/Kelurahan","Kode SLS","SLS","NKS","No Urut Keluarga","No Urut RT","Nama KRT","Alamat","Progres","Hasil Identifikasi"];
const pmlBySls:Record<string,string>={
  "6108030008000100": "Andi Mulia",
  "6108220010000500": "Lambertha Gunda Libra Sari, S.Sos, M.A.P",
  "6108230002000900": "Elsa Wahyuni",
  "6108070011000600": "Fitri L. Manurung, A.Md",
  "6108160006000100": "Epi Sukmawati",
  "6108080016000100": "Aknija Satria, SST",
  "6108230008000400": "Ananta Amca Pratama, Sst",
  "6108090002000400": "Salan, SE, M.A.P",
  "6108170002000100": "Merdekawati",
  "6108100003000200": "Heri Sukriadi",
  "6108230003000500": "Anastasia Velanda",
  "6108080009000300": "Mohammad Ikhwanuddin, S.Tr.Stat",
  "6108230008000500": "Ananta Amca Pratama, Sst",
  "6108110007000600": "Agus Riyanto, S.Tr.Stat",
  "6108100003000400": "Heri Sukriadi",
  "6108080003000900": "Ardana Yogo Husodo, S.Tr.Stat",
  "6108230009000100": "Raditya Amanta Putra, S.Tr.Stat",
  "6108030010000100": "Aswi Faizin",
  "6108020008000600": "Fitrianto Nurma'arif, S.Tr.Stat",
  "6108050004000100": "Fitri Astuti, A.Md.Kom",
  "6108080004001500": "Ibnu",
  "6108050006000100": "Fitri Astuti, A.Md.Kom",
  "6108080002000300": "Meisy Putri",
  "6108050005000500": "Hesti Novyantie",
  "6108230011000300": "Endang Kusmeningsih",
  "6108150005000100": "Julkipli, S.M",
  "6108140008000100": "Fayadh Abiyyi, S.Tr.Stat",
  "6108220007000200": "Lambertha Gunda Libra Sari, S.Sos, M.A.P",
  "6108060005000400": "Fitri L. Manurung, A.Md",
  "6108110016000100": "Agus Riyanto, S.Tr.Stat",
  "6108030010000200": "Aswi Faizin",
  "6108230001001600": "Devica Intan Setyorini, S.Tr.Stat",
  "6108080002000200": "Meisy Putri",
  "6108080007000200": "Nur Wafa Anisah",
  "6108050008000500": "Hesti Novyantie",
  "6108020008000200": "Fitrianto Nurma'arif, S.Tr.Stat",
  "6108080004000101": "Nur Wafa Anisah",
  "6108210008000600": "Yanto",
  "6108160013000500": "Epi Sukmawati",
  "6108220004000500": "Pradono Girsang, Se, M.Se",
  "6108160007000200": "Dewi Pratiwi, S.E",
  "6108230005000500": "M. Reza Saputra",
  "6108230016000400": "M. Reza Saputra",
  "6108120011000600": "Syarif Iqbal Fajar Al Kadri, Se",
  "6108080002000100": "Aknija Satria, Sst",
  "6108230002002200": "Anastasia Velanda",
  "6108030007000500": "Andi Mulia",
  "6108080001000400": "Salan, SE, M.A.P",
  "6108120002000200": "Syarif Iqbal Fajar Al Kadri, Se",
  "6108040013000200": "Chaeroel Soerya Mona, A.Md",
  "6108080004000600": "Ardana Yogo Husodo, S.Tr.Stat",
  "6108150004000200": "Julkipli, S.M",
  "6108010002000400": "Onesimus Jandri Sitohang, A.Md.Stat",
  "6108160003000100": "Dewi Pratiwi, S.E",
  "6108110005000400": "Nurini",
  "6108010005000400": "Onesimus Jandri Sitohang, A.Md.Stat",
  "6108040013000500": "Chaeroel Soerya Mona, A.Md",
  "6108230001000800": "Devica Intan Setyorini, S.Tr.Stat",
  "6108230002001600": "Elsa Wahyuni",
  "6108140008000600": "Fayadh Abiyyi, S.Tr.Stat",
  "6108070007000100": "Henny Sulasmi Patra",
  "6108070010000200": "Henny Sulasmi Patra",
  "6108130004000200": "Raditya Amanta Putra, S.Tr.Stat",
  "6108210008000100": "Yanto",
  "6108210002000600": "Mohammad Ikhwanuddin, S.Tr.Stat",
  "6108230007000100": "Endang Kusmeningsih",
  "6108220003000100": "Pradono Girsang, Se, M.Se",
  "6108110011000200": "Nurini",
  "6108170010000400": "Merdekawati"
};

type DashboardData = {
  progress: any[];
  sls: any[];
  eligible: any[];
};

const numericKeys = new Set([
  "total",
  "open",
  "draft",
  "submitted_by_pencacah",
  "completed_by_pengawas",
  "rejected_by_pengawas",
  "jumlah_sls",
  "petugas"
]);

function toNumber(value: any): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (value === null || value === undefined || value === "") {
    return 0;
  }

  const n = Number(String(value).trim());

  return Number.isFinite(n) ? n : 0;
}

function compareValues(a: any, b: any, key: string): number {
  const av = a ?? "";
  const bv = b ?? "";

  // Sorting angka
  if (numericKeys.has(key)) {
    return toNumber(av) - toNumber(bv);
  }

  // Sorting kode wilayah
  if (
    key === "kode_wilayah" ||
    key === "region_code" ||
    key === "kecamatan_code"
  ) {
    return String(av).localeCompare(
      String(bv),
      "en",
      { numeric: true }
    );
  }

  // Sorting nama dan teks
  return String(av)
    .trim()
    .localeCompare(
      String(bv).trim(),
      "id",
      {
        numeric: true,
        sensitivity: "base"
      }
    );
}


function summarizeEligible(rows: R[]) {
  const hasil = (r: R) =>
    String(r.hasil_identifikasi || "").trim().toLowerCase();

  const progres = (r: R) =>
    String(r.progres || "").trim().toLowerCase();

  return {
    total_keluarga: rows.length,

    selesai: rows.filter(r => progres(r) === "selesai").length,
    belum: rows.filter(r => progres(r) === "belum").length,
    sedang_proses: rows.filter(
      r => progres(r) === "sedang proses"
    ).length,

    eligible: rows.filter(r => hasil(r) === "eligible").length,

    tidak_ditemukan: rows.filter(
      r => hasil(r) === "tidak ditemukan"
    ).length,

    berencana_pindah: rows.filter(
      r => hasil(r).includes("berencana pindah")
    ).length,

    hasil_kosong: rows.filter(r => !hasil(r)).length,

    hasil_lainnya: rows.filter(r =>
      hasil(r) &&
      hasil(r) !== "eligible" &&
      hasil(r) !== "tidak ditemukan" &&
      !hasil(r).includes("berencana pindah")
    ).length,
  };
}

const kec:Record<string,string>={"010":"SILAT HILIR","020":"SILAT HULU","030":"HULU GURUNG","040":"BUNUT HULU","050":"MENTEBAH","060":"BIKA","070":"KALIS","080":"PUTUSSIBAU SELATAN","090":"EMBALOH HILIR","100":"BUNUT HILIR","110":"BOYAN TANJUNG","120":"PENGKADAN","130":"JONGKONG","140":"SELIMBAU","150":"SUHAID","160":"SEBERUANG","170":"SEMITAU","210":"BATANG LUPAR","220":"EMBALOH HULU","230":"PUTUSSIBAU UTARA"};
const num=(r:R,k:string)=>Number(r?.[k]||0),fmt=(v:number)=>v.toLocaleString("id-ID"),pct=(a:number,b:number)=>b?Math.round(a/b*100):0;
const kecOf=(code:any)=>{const s=String(code||"");const c=s.startsWith("6108")?s.slice(4,7):"";return {kecamatan_code:c,kecamatan_name:kec[c]||"Belum dipetakan"}};
const sum=(a:R[])=>a.reduce((o,r)=>{for(const k of ["total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"])o[k]+=num(r,k);return o},{total:0,open:0,draft:0,submitted_by_pencacah:0,completed_by_pengawas:0,rejected_by_pengawas:0});
const statusName=(r:R)=>num(r,"rejected_by_pengawas")?"REJECTED":num(r,"completed_by_pengawas")?"COMPLETED":num(r,"submitted_by_pencacah")?"SUBMITTED":num(r,"draft")?"DRAFT":"OPEN";
export default function Home(){
 const [data, setData] = useState<{
  progress: R[];
  sls: R[];
  eligible: R[];
}>({
  progress: [],
  sls: [],
  eligible: [],
});
 
 const [view,setView]=useState("sls"),[q,setQ]=useState(""),[k,setK]=useState(""),[st,setSt]=useState(""),[pet,setPet]=useState("");
 const [page,setPage]=useState(1),[size,setSize]=useState(10),[sort,setSort]=useState("kode_wilayah"),[dir,setDir]=useState<"asc"|"desc">("asc"),[loading,setLoading]=useState(true),[updated,setUpdated]=useState("");
 const [pmlDisplay,setPmlDisplay]=useState<"chart"|"table">("chart");
 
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

 function properCaseName(value: string) {
  return (value || "")
    .trim()
    .toLocaleLowerCase("id-ID")
    .replace(/(^|[\s.'’-])(\p{L})/gu, (_, separator, letter) =>
      separator + letter.toLocaleUpperCase("id-ID")
    );
}

useEffect(()=>{load()},[]);
 const sls=useMemo(()=>{const map=new Map<string,R>();for(const s of data.sls){const rows=data.progress.filter(p=>String(p.region_code)===String(s.kode_wilayah));map.set(String(s.kode_wilayah),{...s,...kecOf(s.kode_wilayah),...sum(rows),petugas:rows.length})}for(const code of new Set(data.progress.map(p=>String(p.region_code))))if(!map.has(code)){const rows=data.progress.filter(p=>String(p.region_code)===code);map.set(code,{kode_wilayah:code,nama_sls:"SLS "+code,...kecOf(code),...sum(rows),petugas:rows.length})}return [...map.values()]},[data]);
 const kecRows=useMemo(()=>{const m=new Map<string,R>();for(const s of sls){const c=s.kecamatan_code||"000";if(!m.has(c))m.set(c,{kecamatan_code:c,kecamatan_name:s.kecamatan_name,...sum([]),jumlah_sls:0,petugas:0});const x=m.get(c)!;for(const f of ["total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"])x[f]+=num(s,f);x.jumlah_sls++;x.petugas+=num(s,"petugas")}return [...m.values()]},[sls]);
 const pmlRows=useMemo(()=>{const m=new Map<string,R>();for(const s of sls){const code=String(s.kode_wilayah);const nama=pmlBySls[code]||"Belum dipetakan";if(!m.has(nama))m.set(nama,{nama_pml:nama,...sum([]),jumlah_sls:0,kode_sls:[],nama_sls:[],kecamatan_name:[]});const x=m.get(nama)!;for(const f of ["total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"])x[f]+=num(s,f);x.jumlah_sls++;x.kode_sls.push(code);x.nama_sls.push(s.nama_sls||("SLS "+code));if(s.kecamatan_name&&!x.kecamatan_name.includes(s.kecamatan_name))x.kecamatan_name.push(s.kecamatan_name);}return [...m.values()]},[sls]);
 
 const petugasBySls = useMemo(() => {
  const result: Record<string, string[]> = {};

  for (const p of data.progress) {
    const kode = String(p.region_code || "").trim();
    const nama = String(
      p.display_name || p.username || ""
    ).trim();

    if (!kode || !nama) continue;

    if (!result[kode]) result[kode] = [];

    if (!result[kode].includes(nama)) {
      result[kode].push(nama);
    }
  }

  return result;
}, [data.progress]);

const eligibleSlsRows = useMemo(() => {
  const groups = new Map<string, R[]>();

  for (const row of data.eligible) {
    const kode = String(row.kode_sls || "").trim();
    if (!kode) continue;

    if (!groups.has(kode)) groups.set(kode, []);
    groups.get(kode)!.push(row);
  }

  return [...groups.entries()].map(([kode, group]) => {
    const first = group[0];
    const petugas = petugasBySls[kode] || [];

    return {
      kode_sls: kode,
      sls: first.sls || "Belum diketahui",
      kecamatan: first.kecamatan || "Belum dipetakan",
      petugas: petugas.length
        ? petugas.join(", ")
        : "Belum dipetakan",
      jumlah_petugas: petugas.length,
      ...summarizeEligible(group),
    };
  });
}, [data.eligible, petugasBySls]);

const eligibleKecRows = useMemo(() => {
  const groups = new Map<string, R[]>();
  for (const row of data.eligible) {
    const nama = String(row.kecamatan || "Belum dipetakan").trim();
    if (!groups.has(nama)) groups.set(nama, []);
    groups.get(nama)!.push(row);
  }
  return [...groups.entries()].map(([nama, group]) => {
    const kodeSls = new Set(group.map(r => String(r.kode_sls || "").trim()).filter(Boolean));
    const petugas = new Set<string>();
    for (const kode of kodeSls) for (const namaPetugas of petugasBySls[kode] || []) petugas.add(namaPetugas);
    return { kecamatan: nama, jumlah_sls: kodeSls.size, jumlah_petugas: petugas.size, ...summarizeEligible(group) };
  });
}, [data.eligible, petugasBySls]);

// Rekap PPL: keluarga dari SLS yang hanya memiliki satu PPL dapat diatribusikan.
// Untuk SLS dengan beberapa PPL, keluarga dicatat terpisah agar tidak digandakan.
const eligiblePplRows = useMemo(() => {
  const groups = new Map<string, R[]>();
  const sharedGroups: R[][] = [];
  for (const slsRow of eligibleSlsRows) {
    const names = petugasBySls[slsRow.kode_sls] || [];
    const sourceRows = data.eligible.filter(r => String(r.kode_sls || "").trim() === slsRow.kode_sls);
    if (names.length === 1) {
      if (!groups.has(names[0])) groups.set(names[0], []);
      groups.get(names[0])!.push(...sourceRows);
    } else if (names.length > 1) {
      sharedGroups.push(sourceRows);
      for (const name of names) {
        if (!groups.has(name)) groups.set(name, []);
      }
    } else {
      if (!groups.has("Belum dipetakan")) groups.set("Belum dipetakan", []);
      groups.get("Belum dipetakan")!.push(...sourceRows);
    }
  }
  const rows = [...groups.entries()].map(([nama, group]) => {
    const slsUnik = eligibleSlsRows.filter(s => (petugasBySls[s.kode_sls] || []).length === 1 && petugasBySls[s.kode_sls][0] === nama);
    const slsBersama = eligibleSlsRows.filter(s => (petugasBySls[s.kode_sls] || []).length > 1 && petugasBySls[s.kode_sls].includes(nama));
    return { nama_ppl: nama, jumlah_sls: slsUnik.length, sls_multi_ppl: slsBersama.length, kecamatan: [...new Set(slsUnik.map(x => x.kecamatan))].join(", "), ...summarizeEligible(group) };
  });
  if (sharedGroups.length) {
    const shared = sharedGroups.flat();
    rows.push({ nama_ppl: "Belum dialokasikan (SLS multi-PPL)", jumlah_sls: sharedGroups.length, sls_multi_ppl: sharedGroups.length, kecamatan: "—", ...summarizeEligible(shared) });
  }
  return rows;
}, [eligibleSlsRows, data.eligible, petugasBySls]);

const eligiblePmlRows = useMemo(() => {
  const groups = new Map<string, R[]>();
  for (const row of data.eligible) {
    const kode = String(row.kode_sls || "").trim();
    const nama = pmlBySls[kode] || "Belum dipetakan";
    if (!groups.has(nama)) groups.set(nama, []);
    groups.get(nama)!.push(row);
  }
  return [...groups.entries()].map(([nama, group]) => {
    const codes = new Set(group.map(r => String(r.kode_sls || "").trim()).filter(Boolean));
    return { nama_pml: nama, jumlah_sls: codes.size, kecamatan: [...new Set(group.map(r => String(r.kecamatan || "Belum dipetakan")))].join(", "), ...summarizeEligible(group) };
  });
}, [data.eligible]);

// Daftar Eligible menampilkan satu baris untuk setiap keluarga.
// PPL diambil dari data keluarga jika tersedia; jika tidak, hanya dipetakan otomatis
// ketika SLS memiliki tepat satu PPL agar keluarga tidak diasumsikan milik semua PPL.
const eligibleDetailRows = useMemo(() => data.eligible.map((row: R, index: number) => {
  const kode = String(row.kode_sls || row.id_sls || row["Kode SLS"] || "").trim();
  const pplDariData = String(
    row.nama_ppl || row.ppl || row.petugas_ppl || row.nama_petugas || row["PPL"] || ""
  ).trim();
  const pplSls = petugasBySls[kode] || [];
  const namaPpl = pplDariData || (
    pplSls.length === 1
      ? pplSls[0]
      : pplSls.length > 1
      ? "Belum dialokasikan (SLS multi-PPL)"
      : "Belum dipetakan"
  );
  const namaKrtTerpilih =
    row.nama_krt_terpilih ??
    row["Nama KRT Terpilih"] ??
    row.krt_terpilih ??
    row.nama_krt_selected ??
    row.selected_krt_name ??
    "";

  return {
    ...row,
    _row_id: row.id || row.id_eligible || `${kode}-${row.no_urut_keluarga || row["No Urut Keluarga"] || index}`,
    kode_sls: kode,
    nama_ppl: namaPpl,
    nama_pml: pmlBySls[kode] || "Belum dipetakan",
    nama_krt: row.nama_krt || row["Nama KRT"] || "",
    hasil_identifikasi: row.hasil_identifikasi || row["Hasil Identifikasi"] || "",
    nama_krt_terpilih: namaKrtTerpilih,
    kecamatan: row.kecamatan || row["Kecamatan"] || "Belum dipetakan",
    progres: row.progres || row["Progres"] || ""
  };
}), [data.eligible, petugasBySls]);

const [eligibleLevel, setEligibleLevel] = useState<"sls" | "kecamatan" | "ppl" | "pml" | "daftar">("sls");
 
 const petugas = useMemo(() =>
  data.progress.map(r => ({
    ...r,
    display_name: properCaseName(
      r.display_name || r.username || "Nama belum terdaftar"
    ),
    ...kecOf(r.region_code)
  })), [data]);
 const total=sum(data.progress),totalSls=sls.length;
 let rows: R[] =
  view === "eligible"
    ? eligibleLevel === "daftar" ? eligibleDetailRows
      : eligibleLevel === "sls" ? eligibleSlsRows
      : eligibleLevel === "kecamatan" ? eligibleKecRows
      : eligibleLevel === "ppl" ? eligiblePplRows
      : eligiblePmlRows
    : view === "petugas"
    ? petugas
    : view === "kecamatan"
    ? kecRows
    : view === "pml"
    ? pmlRows
    : sls;
 rows = rows.filter(r => {
   const hay = view === "eligible"
     ? Object.values(r).join(" ")
     : view === "petugas"
     ? `${r.display_name} ${r.region_code}`
     : view === "kecamatan"
     ? `${r.kecamatan_code} ${r.kecamatan_name}`
     : view === "pml"
     ? `${r.nama_pml} ${(r.kode_sls || []).join(" ")} ${(r.nama_sls || []).join(" ")}`
     : `${r.kode_wilayah} ${r.nama_sls} ${r.kecamatan_name}`;

   const searchOK = hay.toLowerCase().includes(q.toLowerCase());
   const kecOK = !k || (
     view === "eligible"
       ? String(r.kecamatan || "").split(", ").includes(k)
       : view === "pml"
       ? (r.kecamatan_name || []).includes(k)
       : r.kecamatan_name === k
   );
   const petOK = !pet || (
     view === "eligible"
       ? String(r.petugas || r.nama_ppl || "").includes(pet)
       : r.display_name === pet
   );

   const progress = String(st || "").trim().toLowerCase();
   const statusOK = !st || (
     view === "eligible"
       ? eligibleLevel === "daftar"
         ? String(r.progres || "").trim().toLowerCase() === progress
         : progress === "selesai"
         ? r.selesai > 0
         : progress === "belum"
         ? r.belum > 0
         : progress === "sedang proses"
         ? r.sedang_proses > 0
         : true
       : view === "petugas"
       ? statusName(r) === st
       : st === "OPEN"
       ? num(r, "open") > 0
       : st === "DRAFT"
       ? num(r, "draft") > 0
       : st === "SUBMITTED"
       ? num(r, "submitted_by_pencacah") > 0
       : st === "COMPLETED"
       ? num(r, "completed_by_pengawas") > 0
       : num(r, "rejected_by_pengawas") > 0
   );

   return searchOK && kecOK && petOK && statusOK;
 });
 const eligibleSummaryKeys = eligibleLevel === "daftar"
  ? ["kode_sls","nama_ppl","nama_pml","nama_krt","hasil_identifikasi","nama_krt_terpilih"]
  : eligibleLevel === "sls"
  ? ["kode_sls","sls","kecamatan","petugas","total_keluarga","selesai","belum","sedang_proses","eligible","tidak_ditemukan","berencana_pindah","hasil_lainnya"]
  : eligibleLevel === "kecamatan"
  ? ["kecamatan","jumlah_sls","jumlah_petugas","total_keluarga","selesai","belum","sedang_proses","eligible","tidak_ditemukan","berencana_pindah","hasil_lainnya"]
  : eligibleLevel === "ppl"
  ? ["nama_ppl","jumlah_sls","sls_multi_ppl","total_keluarga","selesai","belum","sedang_proses","eligible","tidak_ditemukan","berencana_pindah","hasil_lainnya"]
  : ["nama_pml","jumlah_sls","total_keluarga","selesai","belum","sedang_proses","eligible","tidak_ditemukan","berencana_pindah","hasil_lainnya"];
 const eligibleSummaryHeaders = eligibleLevel === "daftar"
  ? ["ID SLS","PPL","PML","Nama KRT","Hasil Identifikasi","Nama KRT Terpilih"]
  : eligibleLevel === "sls"
  ? ["Kode SLS","Nama SLS","Kecamatan","PPL","Jumlah Keluarga","Selesai","Belum","Sedang Proses","Eligible","Tidak Ditemukan","Berencana Pindah","Hasil Lainnya"]
  : eligibleLevel === "kecamatan"
  ? ["Kecamatan","Jumlah SLS","Jumlah PPL","Jumlah Keluarga","Selesai","Belum","Sedang Proses","Eligible","Tidak Ditemukan","Berencana Pindah","Hasil Lainnya"]
  : eligibleLevel === "ppl"
  ? ["Nama PPL","Jumlah SLS","SLS Multi-PPL","Jumlah Keluarga Teralokasi","Selesai","Belum","Sedang Proses","Eligible","Tidak Ditemukan","Berencana Pindah","Hasil Lainnya"]
  : ["Nama PML","Jumlah SLS","Jumlah Keluarga","Selesai","Belum","Sedang Proses","Eligible","Tidak Ditemukan","Berencana Pindah","Hasil Lainnya"];
 const keys=view==="eligible"?eligibleSummaryKeys:view==="petugas"?["display_name","region_code","total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"]:view==="kecamatan"?["kecamatan_code","kecamatan_name","jumlah_sls","petugas","total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"]:view==="pml"?["nama_pml","jumlah_sls","kode_sls","nama_sls","total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"]:["kode_wilayah","nama_sls","kecamatan_code","kecamatan_name","petugas","total","open","draft","submitted_by_pencacah","completed_by_pengawas","rejected_by_pengawas"];
 const headers=view==="eligible"?eligibleSummaryHeaders:view==="petugas"?["Nama Petugas","Kode SLS","Kecamatan","Total","Open","Draft","Submit","Approve","Reject"]:view==="kecamatan"?["Kode Kecamatan","Kecamatan","Jumlah SLS","Petugas","Total","Open","Draft","Submit","Approve","Reject"]:view==="pml"?["Nama PML","Jumlah SLS","Kode SLS","Nama Wilayah SLS","Total","Open","Draft","Submit","Approve","Reject"]:["ID SLS","Wilayah","Kode Kecamatan","Kecamatan","Petugas","Total","Open","Draft","Submit","Approve","Reject"];
 const sortedRows = useMemo(() => {
  return [...rows].sort((a, b) => {
    // Kolom Kode SLS dan Nama Wilayah SLS pada tabel PML berupa array.
    // Gabungkan menjadi teks sebelum dibandingkan.
    const valueA = Array.isArray(a[sort]) ? a[sort].join(", ") : a[sort];
    const valueB = Array.isArray(b[sort]) ? b[sort].join(", ") : b[sort];
    const result = compareValues(valueA, valueB, sort);
    return dir === "asc" ? result : -result;
  });
}, [rows, sort, dir]);
 const pages = Math.max(
  1,
  Math.ceil(sortedRows.length / size)
);



const shown = sortedRows.slice(
  (page - 1) * size,
  page * size
);
 function change(v:string){setView(v);setPage(1);setQ("");setK("");setSt("");setPet("");setSort(v==="eligible"?(eligibleLevel==="daftar"?"kode_sls":eligibleLevel==="sls"?"kode_sls":eligibleLevel==="ppl"?"nama_ppl":eligibleLevel==="pml"?"nama_pml":"kecamatan"):v==="sls"?"kode_wilayah":v==="kecamatan"?"kecamatan_code":v==="pml"?"completed_by_pengawas":"display_name");setDir(v==="pml"?"desc":"asc")}
 function sortBy(key:string){setDir(sort===key?(dir==="asc"?"desc":"asc"):"asc");setSort(key);setPage(1)}
 function reset(){setQ("");setK("");setSt("");setPet("");setPage(1)}
 function exportExcel(){const exportRows=view==="eligible"?rows.map(r=>Object.fromEntries(eligibleSummaryKeys.map((key,i)=>[eligibleSummaryHeaders[i],r[key]??""]))):rows.map(r=>view==="petugas"?{"Nama Petugas":r.display_name,"Kode SLS":r.region_code,"Kecamatan":r.kecamatan_name,"Total":r.total,"Open":r.open,"Draft":r.draft,"Submit":r.submitted_by_pencacah,"Approve":r.completed_by_pengawas,"Reject":r.rejected_by_pengawas}:view==="pml"?{"Nama PML":r.nama_pml,"Jumlah SLS":r.jumlah_sls,"Kode SLS":(r.kode_sls||[]).join(", "),"Nama SLS":(r.nama_sls||[]).join(", "),"Total":r.total,"Open":r.open,"Draft":r.draft,"Submit":r.submitted_by_pencacah,"Approve":r.completed_by_pengawas,"Reject":r.rejected_by_pengawas}:r);const ws=XLSX.utils.json_to_sheet(exportRows,{header:headers});const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,view==="eligible"?`Eligible-${eligibleLevel}`:"Monitoring");XLSX.writeFile(wb,view==="eligible"?`monitoring-eligible-${eligibleLevel}.xlsx`:"monitoring-spkrt.xlsx")}
 const options=[...new Set([...Object.values(kec),...data.eligible.map(r=>String(r.kecamatan||"")).filter(Boolean)])].sort();
 const pctApprove=pct(total.completed_by_pengawas,total.total);
 const statusBars=[{key:"open",label:"Open",color:"#f59e0b"},{key:"draft",label:"Draft",color:"#eab308"},{key:"submitted_by_pencacah",label:"Submit",color:"#3b82f6"},{key:"completed_by_pengawas",label:"Approve",color:"#22c55e"},{key:"rejected_by_pengawas",label:"Reject",color:"#ef4444"}];
 
 const pmlChartRows = view === "pml"
  ? [...sortedRows].sort((a, b) => {
      const totalA = toNumber(a.total);
      const totalB = toNumber(b.total);

      const statuses = [
        "completed_by_pengawas",
        "rejected_by_pengawas",
        "submitted_by_pencacah",
        "draft",
        "open"
      ];

      for (const key of statuses) {
        const pctA = totalA
          ? (toNumber(a[key]) / totalA) * 100
          : 0;

        const pctB = totalB
          ? (toNumber(b[key]) / totalB) * 100
          : 0;

        if (pctA !== pctB) {
          return pctB - pctA;
        }
      }

      return String(a.nama_pml || "").localeCompare(
        String(b.nama_pml || ""),
        "id",
        { sensitivity: "base" }
      );
    })
  : [];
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
   <nav className="tabs"><button className={view==="sls"?"active":""} onClick={()=>change("sls")}>☷　Monitoring SLS</button><button className={view==="kecamatan"?"active":""} onClick={()=>change("kecamatan")}>⌖　Monitoring Kecamatan</button><button className={view==="petugas"?"active":""} onClick={()=>change("petugas")}>♟　Monitoring Petugas</button><button className={view==="pml"?"active":""} onClick={()=>change("pml")}>▥　Monitoring PML</button><button className={view==="eligible"?"active":""} onClick={()=>change("eligible")}>✓　Monitoring Eligible</button></nav>
    {view==="eligible"&&<div style={{display:"flex",gap:8,padding:"14px 20px",borderBottom:"1px solid #e5e7eb",flexWrap:"wrap"}}>{([ ["sls","Rekap SLS"],["ppl","Rekap PPL"],["pml","Rekap PML"],["kecamatan","Rekap Kecamatan"],["daftar","Daftar Eligible"] ] as const).map(([level,label])=><button key={level} onClick={()=>{setEligibleLevel(level);setPage(1);setQ("");setK("");setSt("");setPet("");setSort(level==="daftar"||level==="sls"?"kode_sls":level==="ppl"?"nama_ppl":level==="pml"?"nama_pml":"kecamatan");setDir("asc")}} style={{padding:"8px 13px",borderRadius:8,border:"1px solid #cbd5e1",background:eligibleLevel===level?"#166534":"white",color:eligibleLevel===level?"white":"#334155",fontWeight:600,cursor:"pointer"}}>{label}</button>)}</div>}
    <div className="filters"><input value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder={view==="eligible"?"Cari nama PPL/PML, SLS, atau kecamatan...":view==="petugas"?"Cari nama petugas atau kode SLS...":"Cari ID SLS, wilayah, atau kecamatan..."}/><select value={st} onChange={e=>{setSt(e.target.value);setPage(1)}}><option value="">Semua {view==="eligible"?"Progres":"Status"}</option>{(view==="eligible"?[...new Set(data.eligible.map(r=>String(r.progres||"")).filter(Boolean))].sort():["OPEN","DRAFT","SUBMITTED","COMPLETED","REJECTED"]).map(x=><option key={x} value={x}>{x}</option>)}</select><select value={k} onChange={e=>{setK(e.target.value);setPage(1)}}><option value="">Semua Kecamatan</option>{options.map(x=><option key={x}>{x}</option>)}</select>{view==="petugas"&&<select value={pet} onChange={e=>{setPet(e.target.value);setPage(1)}}><option value="">Semua Petugas</option>{[...new Set(petugas.map(x=>x.display_name))].sort().map(x=><option key={x}>{x}</option>)}</select>}<button className="reset" onClick={reset}>↻ Reset Filter</button></div>
   <div className="tablebox"><div className="tabletitle"><div><h2>{view==="eligible"?(eligibleLevel==="daftar"?"Daftar Eligible":`Monitoring Eligible — ${eligibleLevel.toUpperCase()}`):view==="sls"?"Detail SLS":view==="kecamatan"?"Progress Kecamatan":view==="pml"?"Progress PML":"Daftar Petugas"}</h2><p>{view==="eligible"?(eligibleLevel==="ppl"?"SLS dengan lebih dari satu PPL ditampilkan terpisah sebagai belum dialokasikan agar jumlah keluarga tidak terhitung ganda.":eligibleLevel==="daftar"?"Satu baris untuk setiap keluarga. PPL pada SLS multi-PPL ditandai belum dialokasikan jika identitas PPL keluarga tidak tersedia.":"Data dimuat dari database. Klik judul kolom untuk mengurutkan."):"Gunakan judul kolom untuk mengurutkan data"}</p></div><span>{fmt(rows.length)} baris data</span></div>{view==="pml"&&<div style={{padding:"18px 22px",borderBottom:"1px solid #e5e7eb"}}>
 <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:14}}>
  <div><h3 style={{margin:"0 0 4px",fontSize:15}}>Komposisi Status Pekerjaan per PML</h3><p style={{margin:0,fontSize:12,color:"#64748b"}}>Diurutkan berdasarkan jumlah approve tertinggi</p></div>
  <div style={{display:"flex",gap:6}}><button type="button" onClick={()=>setPmlDisplay("chart")} style={{padding:"8px 12px",borderRadius:8,border:"1px solid #cbd5e1",background:pmlDisplay==="chart"?"#1e293b":"white",color:pmlDisplay==="chart"?"white":"#334155",cursor:"pointer"}}>▥ Bar Chart</button><button type="button" onClick={()=>setPmlDisplay("table")} style={{padding:"8px 12px",borderRadius:8,border:"1px solid #cbd5e1",background:pmlDisplay==="table"?"#1e293b":"white",color:pmlDisplay==="table"?"white":"#334155",cursor:"pointer"}}>☷ Table</button></div>
 </div>
  {pmlDisplay==="chart"&&<><div style={{display:"flex",gap:14,flexWrap:"wrap",marginBottom:14}}>{statusBars.map(s=><span key={s.key} style={{display:"inline-flex",alignItems:"center",gap:6,fontSize:12,color:"#475569"}}><i style={{width:9,height:9,borderRadius:3,background:s.color,display:"inline-block"}}/>{s.label}</span>)}</div>
 <style>{`@keyframes pmlGrow{from{transform:scaleX(0);opacity:.45}to{transform:scaleX(1);opacity:1}} .pml-segment{transform-origin:left center;animation:pmlGrow .75s cubic-bezier(.2,.75,.25,1) both} .pml-row:hover .pml-track{outline:2px solid #94a3b8;outline-offset:2px}`}</style>
 <div style={{display:"grid",gap:13}}>{pmlChartRows.map((r:any,i:number)=><div className="pml-row" key={r.nama_pml} style={{display:"grid",gridTemplateColumns:"minmax(125px,190px) 1fr 62px",alignItems:"center",gap:12}}><b style={{fontSize:12,overflowWrap:"anywhere"}}>{r.nama_pml}</b><div className="pml-track" title={statusBars.map(s=>{const n=num(r,s.key);return `${s.label}: ${fmt(n)} (${pct(n,num(r,"total"))}%)`}).join(" | ")} style={{height:24,display:"flex",overflow:"hidden",borderRadius:6,background:"#f1f5f9",cursor:"help"}}>{statusBars.map((s,j)=><div className="pml-segment" key={s.key} style={{width:`${pct(num(r,s.key),num(r,"total"))}%`,background:s.color,minWidth:0,animationDelay:`${i*45+j*35}ms`}}/>)}</div><span style={{fontSize:12,textAlign:"right",fontWeight:700}}>{fmt(num(r,"completed_by_pengawas"))} <small style={{fontWeight:400,color:"#64748b"}}>approve</small></span></div>)}</div>
 <p style={{fontSize:11,color:"#64748b",margin:"12px 0 0"}}>Arahkan kursor ke batang untuk melihat jumlah dan persentase setiap status.</p>
 </>}
 </div>}{(view!=="pml"||pmlDisplay==="table")&&<><div className="scroll"><table><thead><tr>{headers.map((h,i)=><th key={h} onClick={()=>sortBy(keys[i])}>{h} <span>{sort===keys[i]?(dir==="asc"?"↑":"↓"):"↕"}</span></th>)}</tr></thead><tbody>{loading?<tr><td colSpan={headers.length} className="empty">Memuat data...</td></tr>:shown.length===0?<tr><td colSpan={headers.length} className="empty">Tidak ada data yang cocok dengan filter.</td></tr>:shown.map((r,i)=><tr key={`${r.region_code||r.kode_wilayah||r.kecamatan_code||r["Kode SLS"]||i}-${i}`}>{view==="eligible"?eligibleSummaryKeys.map(key=><td key={key}>{eligibleLevel==="daftar"?(r[key]??"—"):key==="total_keluarga"?fmt(num(r,key)):key==="petugas"?r.petugas:key==="kecamatan"?r.kecamatan:key==="kode_sls"?r.kode_sls:key==="sls"?r.sls:key==="nama_ppl"?r.nama_ppl:key==="nama_pml"?r.nama_pml:fmt(num(r,key))}</td>):view==="pml"?<><td><b>{r.nama_pml}</b></td><td>{fmt(num(r,"jumlah_sls"))}</td><td><span className="code">{(r.kode_sls||[]).join(", ")}</span></td><td>{(r.nama_sls||[]).join(", ")}</td><td>{fmt(num(r,"total"))}</td><td className="orangeText">{fmt(num(r,"open"))}</td><td className="amber">{fmt(num(r,"draft"))}</td><td className="blueText">{fmt(num(r,"submitted_by_pencacah"))}</td><td className="greenText">{fmt(num(r,"completed_by_pengawas"))}</td><td className="redText">{fmt(num(r,"rejected_by_pengawas"))}</td></>:view==="petugas"?<><td><b>{r.display_name}</b></td><td>{r.region_code}</td><td>{r.kecamatan_name}</td><td>{fmt(num(r,"total"))}</td><td className="orangeText">{fmt(num(r,"open"))}</td><td className="amber">{fmt(num(r,"draft"))}</td><td className="blueText">{fmt(num(r,"submitted_by_pencacah"))}</td><td className="greenText">{fmt(num(r,"completed_by_pengawas"))}</td><td className="redText">{fmt(num(r,"rejected_by_pengawas"))}</td></>:view==="kecamatan"?<><td>{r.kecamatan_code}</td><td><b>{r.kecamatan_name}</b></td><td>{fmt(num(r,"jumlah_sls"))}</td><td>{fmt(num(r,"petugas"))}</td><td>{fmt(num(r,"total"))}</td><td>{fmt(num(r,"open"))}</td><td>{fmt(num(r,"draft"))}</td><td>{fmt(num(r,"submitted_by_pencacah"))}</td><td>{fmt(num(r,"completed_by_pengawas"))}</td><td>{fmt(num(r,"rejected_by_pengawas"))}</td></>:<><td><b className="code">{r.kode_wilayah}</b></td><td><b>{r.nama_sls}</b></td><td>{r.kecamatan_code||"—"}</td><td>{r.kecamatan_name}</td><td>{fmt(num(r,"petugas"))}</td><td>{fmt(num(r,"total"))}</td><td>{fmt(num(r,"open"))}</td><td>{fmt(num(r,"draft"))}</td><td>{fmt(num(r,"submitted_by_pencacah"))}</td><td>{fmt(num(r,"completed_by_pengawas"))}</td><td>{fmt(num(r,"rejected_by_pengawas"))}</td></>}</tr>)}</tbody></table></div><footer className="pager"><div><select value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}><option value={10}>10 Baris</option><option value={25}>25 Baris</option><option value={50}>50 Baris</option><option value={100}>100 Baris</option></select><span>Menampilkan {rows.length?(page-1)*size+1:0}–{Math.min(page*size,rows.length)} dari {fmt(rows.length)} baris</span></div><div className="pages"><button disabled={page===1} onClick={()=>setPage(page-1)}>‹</button><span>{page} / {pages}</span><button disabled={page===pages} onClick={()=>setPage(page+1)}>›</button></div></footer></>}
   </div>
  </section>
  <div className="footnote">MONITORING SPKRT · KABUPATEN KAPUAS HULU · DATA DIPERBARUI DARI SUPABASE</div>
 </main>
}