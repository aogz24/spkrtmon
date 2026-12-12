
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import names from "@/data/petugas.json";

export const dynamic = "force-dynamic";

const pmlBySls: Record<string, string> = {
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
  "6108170010000400": "Merdekawati",
};

type ProgressRow = {
  username: string;
  email: string | null;
  role_name: string | null;
  region_code: string | null;
  total: number | null;
  open: number | null;
  draft: number | null;
  submitted_by_pencacah: number | null;
  completed_by_pengawas: number | null;
  rejected_by_pengawas: number | null;
  updated_at: string | null;
};

export async function GET() {
  try {
    const db = supabaseAdmin();

    const [p, s, eligible] = await Promise.all([
      db.from("monitoring_progress")
        .select(`
          username,email,role_name,region_code,total,open,draft,
          submitted_by_pencacah,completed_by_pengawas,
          rejected_by_pengawas,updated_at
        `)
        .order("username"),

      db.from("wilayah_sls")
        .select("kode_wilayah,nama_sls,kecamatan_code,kecamatan_name")
        .order("kode_wilayah"),

      getAllEligible(db),
    ]);

    if (p.error) throw p.error;
    if (s.error) throw s.error;

    const progressRows = (p.data || []) as ProgressRow[];

    // Ambil nama petugas dari data progress.
    const progress = progressRows
      .filter((r) => /petugas|pencacah/i.test(r.role_name || ""))
      .map((r) => {
        const email = String(r.email || "").trim().toLowerCase();
        const { email: privateEmail, ...safe } = r;

        return {
          ...safe,
          display_name:
            (names as Record<string, string>)[email] ||
            r.username ||
            "Nama belum terdaftar",
        };
      });

    // Pemetaan PPL berdasarkan kode SLS.
    const pplBySls = new Map<string, string[]>();

    for (const r of progressRows) {
      if (!/petugas|pencacah|ppl/i.test(r.role_name || "")) continue;

      const kodeSls = String(r.region_code || "").trim();
      if (!kodeSls) continue;

      const email = String(r.email || "").trim().toLowerCase();
      const nama =
        (names as Record<string, string>)[email] ||
        r.username ||
        "Nama belum terdaftar";

      const daftar = pplBySls.get(kodeSls) || [];

      if (!daftar.includes(nama)) {
        daftar.push(nama);
      }

      pplBySls.set(kodeSls, daftar);
    }

    // Tambahkan nama PPL dan PML ke setiap baris eligible.
    const eligibleWithPetugas = eligible.map((r: any) => {
      const kodeSls = String(r.kode_sls || "").trim();

      return {
        ...r,
        ppl: (pplBySls.get(kodeSls) || []).join(", ") || "-",
        pml: pmlBySls[kodeSls] || "-",
      };
    });

    const timestamps = progressRows
      .map((r) => r.updated_at)
      .filter(Boolean)
      .map((value) => new Date(value as string).getTime())
      .filter((value) => Number.isFinite(value));

    const lastUpdated =
      timestamps.length > 0
        ? new Date(Math.max(...timestamps)).toISOString()
        : null;

    return NextResponse.json({
      progress,
      sls: s.data || [],
      eligible: eligibleWithPetugas,
      last_updated: lastUpdated,
    });
  } catch (error) {
    console.error("API DATA ERROR:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Gagal mengambil data.",
      },
      { status: 500 }
    );
  }
}

async function getAllEligible(db: ReturnType<typeof supabaseAdmin>) {
  const pageSize = 1000;
  let from = 0;
  const allRows: any[] = [];

  while (true) {
    const { data, error } = await db
      .from("monitoring_eligible")
      .select(`
        eligible_key,kab_kota,kecamatan,desa_kelurahan,kode_sls,sls,nks,
        no_urut_keluarga,no_urut_rt,nama_krt,nama_krt_terpilih,alamat,
        progres,hasil_identifikasi,updated_at
      `)
      .order("kode_sls")
      .range(from, from + pageSize - 1);

    if (error) throw error;

    const rows = data || [];
    allRows.push(...rows);

    if (rows.length < pageSize) break;

    from += pageSize;
  }

  return allRows;
}
