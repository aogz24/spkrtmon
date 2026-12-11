import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { currentAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const chunk = <T,>(items: T[], size = 500) => {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
};

const clean = (value: unknown) =>
  String(value ?? "").trim();

export async function POST(req: Request) {
  const admin = await currentAdmin();

  if (!admin) {
    return NextResponse.json(
      { error: "Akses admin diperlukan." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const db = supabaseAdmin();

    const progress = Array.isArray(body.progress) ? body.progress : [];
    const sls = Array.isArray(body.sls) ? body.sls : [];
    const rawEligible = Array.isArray(body.eligible) ? body.eligible : [];

    if (!progress.length && !sls.length && !rawEligible.length) {
      return NextResponse.json(
        { error: "Tidak ada data untuk diimpor." },
        { status: 400 }
      );
    }

    // Impor master SLS lama.
    if (sls.length) {
      for (const batch of chunk(sls)) {
        const { error } = await db
          .from("wilayah_sls")
          .upsert(batch, { onConflict: "kode_wilayah" });

        if (error) throw error;
      }
    }

    // Impor progres SPKRT lama.
    if (progress.length) {
      for (const batch of chunk(progress)) {
        const { error } = await db
          .from("monitoring_progress")
          .upsert(batch, { onConflict: "username,region_code" });

        if (error) throw error;
      }
    }

    // Membuat kunci unik yang stabil untuk data Eligible.
    const occurrences = new Map<string, number>();

    const eligible = rawEligible
      .map((r: any) => {
        const row = {
          kab_kota: clean(r.kab_kota),
          kecamatan: clean(r.kecamatan),
          desa_kelurahan: clean(r.desa_kelurahan),
          kode_sls: clean(r.kode_sls),
          sls: clean(r.sls),
          nks: clean(r.nks),
          no_urut_keluarga: clean(r.no_urut_keluarga),
          no_urut_rt: clean(r.no_urut_rt),
          nama_krt: clean(r.nama_krt),
          alamat: clean(r.alamat),
          progres: clean(r.progres),
          hasil_identifikasi: clean(r.hasil_identifikasi),
        };

        if (!row.kode_sls) return null;

        // Identitas keluarga jika tersedia.
        if (row.nks && row.no_urut_keluarga) {
          row["eligible_key" as keyof typeof row] =
            `${row.kode_sls}|${row.nks}|${row.no_urut_keluarga}`;
        }

        return row;
      })
      .filter(Boolean)
      .map((row: any) => {
        if (!row.eligible_key) {
          // Fallback untuk baris tanpa nomor urut keluarga.
          const signature = JSON.stringify(row);
          const occurrence = (occurrences.get(signature) || 0) + 1;
          occurrences.set(signature, occurrence);

          const hash = createHash("sha256")
            .update(`${signature}|${occurrence}`)
            .digest("hex");

          row.eligible_key = `fallback-${hash}`;
        }

        return {
          ...row,
          updated_at: new Date().toISOString(),
        };
      });

    if (rawEligible.length && !eligible.length) {
      throw new Error("Data Eligible tidak memiliki Kode SLS yang valid.");
    }

    if (eligible.length) {
      for (const batch of chunk(eligible)) {
        const { error } = await db
          .from("monitoring_eligible")
          .upsert(batch, { onConflict: "eligible_key" });

        if (error) throw error;
      }
    }

    return NextResponse.json({
      ok: true,
      progress_count: progress.length,
      sls_count: sls.length,
      eligible_count: eligible.length,
      admin,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || "Impor gagal." },
      { status: 400 }
    );
  }
}