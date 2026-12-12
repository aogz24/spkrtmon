
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import names from "@/data/petugas.json";

export const dynamic = "force-dynamic";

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

    const progress = (p.data || [])
      .filter(r => /petugas|pencacah/i.test(r.role_name || ""))
      .map(r => {
        const email = String(r.email || "").trim().toLowerCase();
        const { email: privateEmail, ...safe } = r as any;

        return {
          ...safe,
          display_name:
            (names as Record<string, string>)[email] ||
            r.username ||
            "Nama belum terdaftar"
        };
      });

    // Ambil updated_at paling baru dari seluruh data
    const timestamps = (p.data || [])
      .map(r => r.updated_at)
      .filter(Boolean)
      .map(r => new Date(r).getTime());

    const latest = timestamps.length
      ? Math.max(...timestamps)
      : null;

    const last_updated = latest
      ? new Date(latest).toISOString()
      : null;

    return NextResponse.json(
  {
    progress,
    sls: s.data || [],
    eligible,
    last_updated,
  },
  {
    headers: { "Cache-Control": "no-store" },
  }
);

  } catch (e: any) {
    return NextResponse.json(
      { error: e.message },
      { status: 500 }
    );
  }
}

async function getAllEligible(db: ReturnType<typeof supabaseAdmin>) {
  const pageSize = 1000;
  let from = 0;
  let allRows: any[] = [];

  while (true) {
    const to = from + pageSize - 1;

    const { data, error } = await db
      .from("monitoring_eligible")
      .select(`
        eligible_key,
        kab_kota,
        kecamatan,
        desa_kelurahan,
        kode_sls,
        sls,
        nks,
        no_urut_keluarga,
        no_urut_rt,
        nama_krt,
        nama_krt_terpilih,
        alamat,
        progres,
        hasil_identifikasi,
        updated_at
      `)
      .order("kode_sls")
      .range(from, to);

    if (error) throw error;

    const rows = data || [];
    allRows = allRows.concat(rows);

    if (rows.length < pageSize) break;

    from += pageSize;
  }

  return allRows;
}
