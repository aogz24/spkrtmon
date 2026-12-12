
"use client";

import { useState } from "react";
import * as XLSX from "xlsx";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState(false);

  const [progressFile, setProgressFile] = useState<File | null>(null);
  const [eligibleFile, setEligibleFile] = useState<File | null>(null);
  const [slsFile, setSlsFile] = useState<File | null>(null);

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e: any) {
    e.preventDefault();
    setMsg("Memeriksa akun...");

    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const d = await r.json();

      if (!r.ok) throw new Error(d.error || "Login gagal");

      setLogged(true);
      setMsg("Login admin berhasil.");
    } catch (e: any) {
      setMsg("Gagal: " + e.message);
    }
  }

  async function sheet(f: File) {
    const b = await f.arrayBuffer();
    const w = XLSX.read(b, { type: "array", raw: false });

    return XLSX.utils.sheet_to_json(
      w.Sheets[w.SheetNames[0]],
      { defval: "", raw: false }
    );
  }

  const key = (o: any, k: string) =>
    Object.keys(o).find(
      (x) => x.trim().toLowerCase() === k.toLowerCase()
    );

  const get = (o: any, k: string) =>
    key(o, k) ? o[key(o, k)!] : "";

  async function imp() {
    try {
      if (!progressFile && !eligibleFile && !slsFile) {
        setMsg("Pilih minimal satu file untuk diimpor.");
        return;
      }

      setLoading(true);
      setMsg("Membaca file Excel...");

      // 1. Data progres SPKRT
      let progress: any[] = [];

      if (progressFile) {
        const rows = await sheet(progressFile);

        progress = rows
          .map((o: any) => ({
            username: String(get(o, "username")).trim(),
            email: String(get(o, "email")).trim(),
            role_name: String(get(o, "roleName")).trim(),
            region_code: String(get(o, "regionCode")).trim(),
            total: Number(get(o, "total")) || 0,
            open: Number(get(o, "OPEN")) || 0,
            draft: Number(get(o, "DRAFT")) || 0,
            submitted_by_pencacah:
              Number(get(o, "SUBMITTED BY Pencacah")) || 0,
            completed_by_pengawas:
              Number(get(o, "COMPLETED BY Pengawas")) || 0,
            rejected_by_pengawas:
              Number(get(o, "REJECTED BY Pengawas")) || 0,
          }))
          .filter(
            (x: any) =>
              x.username &&
              x.region_code &&
              /petugas|pencacah/i.test(x.role_name)
          );
      }

      // 2. Master SLS
      let sls: any[] = [];

      if (slsFile) {
        const sr = await sheet(slsFile);

        sls = sr
          .map((o: any) => ({
            kode_wilayah: String(
              get(o, "kode_wilayah") || get(o, "regionCode")
            ).trim(),
            nama_sls: String(
              get(o, "namasls") || get(o, "nama_sls")
            ).trim(),
            kecamatan_code:
              String(get(o, "kecamatan_code") || "").trim() || null,
            kecamatan_name:
              String(
                get(o, "kecamatan_name") || get(o, "kecamatan") || ""
              ).trim() || null,
          }))
          .filter((x: any) => x.kode_wilayah && x.nama_sls);
      }

      // 3. Data Monitoring Eligible
      let eligible: any[] = [];

      if (eligibleFile) {
        const erows = await sheet(eligibleFile);

        if (!erows.length) {
          throw new Error("File Eligible tidak memiliki data.");
        }

        const required = [
          "Kab/Kota",
          "Kecamatan",
          "Desa/Kelurahan",
          "Kode SLS",
          "SLS",
          "NKS",
          "No Urut Keluarga",
          "No Urut RT",
          "Nama KRT",
          "Alamat",
          "Progres",
          "Hasil Identifikasi",
          "Nama Keluarga Terpilih",
        ];

        const headers = Object.keys(erows[0] as any).map((h) =>
          h.trim().toLowerCase()
        );

        const missing = required.filter(
          (h) => !headers.includes(h.toLowerCase())
        );

        if (missing.length) {
          throw new Error(
            "Kolom Excel tidak ditemukan: " + missing.join(", ")
          );
        }

        eligible = erows
          .map((o: any) => ({
            kab_kota: String(get(o, "Kab/Kota")).trim(),
            kecamatan: String(get(o, "Kecamatan")).trim(),
            desa_kelurahan: String(
              get(o, "Desa/Kelurahan")
            ).trim(),
            kode_sls: String(get(o, "Kode SLS")).trim(),
            sls: String(get(o, "SLS")).trim(),
            nks: String(get(o, "NKS")).trim(),
            no_urut_keluarga: String(
              get(o, "No Urut Keluarga")
            ).trim(),
            no_urut_rt: String(get(o, "No Urut RT")).trim(),
            nama_krt: String(get(o, "Nama KRT")).trim(),
            alamat: String(get(o, "Alamat")).trim(),
            progres: String(get(o, "Progres")).trim(),
            hasil_identifikasi: String(
              get(o, "Hasil Identifikasi")
            ).trim(),
            nama_krt_terpilih: String(
              get(o, "Nama Keluarga Terpilih")
            ).trim(),
          }))
          .filter((x: any) => x.kode_sls);

        if (!eligible.length) {
          throw new Error("Tidak ada baris Eligible dengan Kode SLS.");
        }
      }

      // 4. Kirim seluruh data ke API
      setMsg("Mengirim data ke database Supabase...");

      const r = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress, sls, eligible }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "Impor gagal");
      }

      setMsg(
        `Impor berhasil! Progres: ${d.progress_count ?? 0} baris, ` +
        `Master SLS: ${d.sls_count ?? 0} baris, ` +
        `Monitoring Eligible: ${d.eligible_count ?? 0} baris.`
      );

    } catch (e: any) {
      setMsg("Gagal: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setLogged(false);
    setPassword("");
    setMsg("Anda telah keluar.");
  }

  return (
    <main className="admin">
      <div className="adminbox">
        <a href="/" className="back">
          ← Kembali ke dashboard publik
        </a>

        <h1>Kelola Data FASIH</h1>
        <p>Area khusus administrator. Impor Excel progres, Eligible, dan master SLS.</p>

        {!logged ? (
          <form onSubmit={login} className="form">
            <label>
              Email admin
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label>
              Password
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button className="primary" type="submit">
              Masuk sebagai admin
            </button>
          </form>
        ) : (
          <section className="form">
            <div className="success">Login admin aktif</div>

            <label>
              File Excel progres
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) =>
                  setProgressFile(e.target.files?.[0] || null)
                }
              />
            </label>

            <small>
              Kolom: username, email, roleName, regionCode, total,
              OPEN, DRAFT, SUBMITTED BY Pencacah,
              COMPLETED BY Pengawas, REJECTED BY Pengawas.
            </small>

            <label>
              File Excel Monitoring Eligible
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) =>
                  setEligibleFile(e.target.files?.[0] || null)
                }
              />
            </label>

            <small>
              Kolom: Kab/Kota, Kecamatan, Desa/Kelurahan,
              Kode SLS, SLS, NKS, No Urut Keluarga,
              No Urut RT, Nama KRT, Alamat, Progres,
              Hasil Identifikasi.
            </small>

            <label>
              Master SLS (opsional)
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) =>
                  setSlsFile(e.target.files?.[0] || null)
                }
              />
            </label>

            <button
              className="primary"
              type="button"
              onClick={imp}
              disabled={loading}
            >
              {loading ? "Sedang mengimpor..." : "Impor ke database"}
            </button>

            <button
              onClick={logout}
              className="secondary"
              type="button"
            >
              Keluar
            </button>
          </section>
        )}

        {msg && <div className="message">{msg}</div>}
      </div>
    </main>
  );
}
