
"use client";

import { useEffect, useMemo, useState } from "react";

const PAGE_SIZE = 20;

type EligibleRow = {
  eligible_key?: string;
  kode_sls?: string;
  sls?: string;
  ppl?: string;
  pml?: string;
  nama_krt?: string;
  nama_krt_terpilih?: string;
  kecamatan?: string;
  desa_kelurahan?: string;
  nks?: string;
  no_urut_keluarga?: string | number;
  no_urut_rt?: string | number;
  progres?: string;
  hasil_identifikasi?: string;
  hasil_identifikasi_display: string;
};

function mapHasilIdentifikasi(value: unknown) {
  const hasil = String(value || "").trim().toUpperCase();

  return hasil === "ELIGIBLE"
    ? "Eligible"
    : "Tidak Eligible";
}

export default function DaftarSampelPage() {
  const [rows, setRows] = useState<EligibleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState("");

  const [search, setSearch] = useState("");
  const [filterHasil, setFilterHasil] = useState("SEMUA");
  const [filterKecamatan, setFilterKecamatan] = useState("SEMUA");

  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("kode_sls");
  const [sortDirection, setSortDirection] = useState("asc");

  // AMBIL DATA
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("/api/data", {
          cache: "no-store",
        });

        if (!res.ok) {
          const result = await res.json().catch(() => ({}));
          throw new Error(
            result.error || "Gagal mengambil data eligible."
          );
        }

        const result = await res.json();

        const eligible =
          result.eligible ??
          result.eligibleRows ??
          result.data?.eligible ??
          [];

        setRows(Array.isArray(eligible) ? eligible : []);

        setUpdated(
          result.last_updated
            ? new Date(result.last_updated).toLocaleString("id-ID")
            : ""
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Terjadi kesalahan."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // OPSI KECAMATAN
  const kecamatanOptions = useMemo(
    () =>
      [...new Set(rows.map((r) => r.kecamatan).filter(Boolean))].sort(
        (a, b) => String(a).localeCompare(String(b), "id")
      ),
    [rows]
  );

  // PEMETAAN HASIL IDENTIFIKASI PADA DATA
  const mappedRows = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        hasil_identifikasi_display: mapHasilIdentifikasi(
          r.hasil_identifikasi
        ),
      })),
    [rows]
  );

  // FILTER
  const filteredRows = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return mappedRows.filter((r) => {
      const cocokHasil =
        filterHasil === "SEMUA" ||
        r.hasil_identifikasi_display === filterHasil;

      const cocokKecamatan =
        filterKecamatan === "SEMUA" ||
        r.kecamatan === filterKecamatan;

      const teks = [
        r.kode_sls,
        r.sls,
        r.ppl,
        r.pml,
        r.nama_krt,
        r.nama_krt_terpilih,
        r.kecamatan,
        r.desa_kelurahan,
        r.nks,
        r.hasil_identifikasi_display,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        cocokHasil &&
        cocokKecamatan &&
        (!keyword || teks.includes(keyword))
      );
    });
  }, [mappedRows, search, filterHasil, filterKecamatan]);

  // SORTING
  const sortedRows = useMemo(() => {
    return [...filteredRows].sort((a, b) => {
      const valueA = String(
        sortKey === "hasil_identifikasi"
          ? a.hasil_identifikasi_display
          : a[sortKey] ?? ""
      ).toLowerCase();

      const valueB = String(
        sortKey === "hasil_identifikasi"
          ? b.hasil_identifikasi_display
          : b[sortKey] ?? ""
      ).toLowerCase();

      const comparison = valueA.localeCompare(valueB, "id", {
        numeric: true,
      });

      return sortDirection === "asc"
        ? comparison
        : -comparison;
    });
  }, [filteredRows, sortKey, sortDirection]);

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(sortedRows.length / PAGE_SIZE)
  );

  const currentRows = sortedRows.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search, filterHasil, filterKecamatan]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // RESET
  function resetFilter() {
    setSearch("");
    setFilterHasil("SEMUA");
    setFilterKecamatan("SEMUA");
    setPage(1);
  }

  // SORT HEADER
  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((prev) =>
        prev === "asc" ? "desc" : "asc"
      );
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  }

  function SortHeader({
    label,
    field,
  }: {
    label: string;
    field: string;
  }) {
    return (
      <th
        onClick={() => handleSort(field)}
        style={{ cursor: "pointer", whiteSpace: "nowrap" }}
      >
        {label}{" "}
        <span>
          {sortKey === field
            ? sortDirection === "asc"
              ? "↑"
              : "↓"
            : "↕"}
        </span>
      </th>
    );
  }

  // EXPORT EXCEL (CSV)
  function exportExcel() {
    const headers = [
      "ID SLS",
      "PPL",
      "PML",
      "Nama KRT",
      "Hasil Identifikasi",
      "Nama KRT Terpilih",
    ];

    const data = sortedRows.map((r) => [
      r.kode_sls ?? "",
      r.ppl ?? "",
      r.pml ?? "",
      r.nama_krt ?? "",
      r.hasil_identifikasi_display,
      r.nama_krt_terpilih ?? "",
    ]);

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [headers, ...data]
      .map((row) => row.map(escapeCSV).join(";"))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "daftar-eligible.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  }

  const formatNumber = (value: number) =>
    Number(value || 0).toLocaleString("id-ID");

  if (loading) {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        background: "linear-gradient(135deg, #f0fdf4 0%, #ffffff 55%, #ecfdf5 100%)",
        fontFamily: "Arial, sans-serif",
        animation: "fadeIn .5s ease"
      }}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: .5; }
          50% { opacity: 1; }
        }
      `}</style>

      <img
        src="/logo.png"
        alt="Logo BPS"
        style={{
          width: 105,
          height: 105,
          objectFit: "contain",
          marginBottom: 22
        }}
      />

      <h2
        style={{
          color: "#f47718",
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 1.5,
          margin: "0 0 8px"
        }}
      >
        MONITORING SPKRT
      </h2>

      <p
        style={{
          color: "#64748b",
          fontSize: 13,
          margin: "0 0 30px"
        }}
      >
        KABUPATEN KAPUAS HULU
      </p>

      <div
        style={{
          width: 36,
          height: 36,
          border: "4px solid #dcfce7",
          borderTopColor: "#f47718",
          borderRadius: "50%",
          animation: "spin .8s linear infinite"
        }}
      />

      <p
        style={{
          color: "#475569",
          fontSize: 13,
          marginTop: 18,
          animation: "pulse 1.5s ease-in-out infinite"
        }}
      >
        Sedang menyiapkan data monitoring...
      </p>

      <span
        style={{
          position: "absolute",
          bottom: 25,
          color: "#94a3b8",
          fontSize: 11,
          letterSpacing: 1
        }}
      >
        BADAN PUSAT STATISTIK · KAPUAS HULU
      </span>
    </main>
  );
}
  // TAMPILAN
  return (
    <main className="app">
      {/* HEADER DASHBOARD */}
      <header className="hero">
        <div className="brandmark">
          <img src="/logo.png" alt="Logo" />
        </div>

        <div className="brand">
          <h1>MONITORING SPKRT</h1>
          <p>MONITORING Pemutakhiran · KAPUAS HULU</p>
        </div>

        <div className="sync">
          <span className="dot" />
          {updated
            ? `Sinkronisasi: ${updated}`
            : "Menyiapkan data..."}
        </div>

        <div className="actions">
          <button onClick={() => window.print()}>
            ▤ Export PDF
          </button>

          <button
            onClick={exportExcel}
            className="excel"
            disabled={loading || sortedRows.length === 0}
          >
            ↓ Export Excel
          </button>

          <a href="/admin">Admin</a>
        </div>
      </header>

      {/* STATISTIK */}
      <section
        className="stats"
        style={{
          gridTemplateColumns: "repeat(3, minmax(130px, 1fr))",
        }}
      >
        <article>
          <label>Total Eligible</label>
          <strong>{formatNumber(rows.length)}</strong>
          <small>Seluruh data keluarga</small>
        </article>

        <article>
          <label>Hasil Pencarian</label>
          <strong className="orangeText">
            {formatNumber(filteredRows.length)}
          </strong>
          <small>Data sesuai filter</small>
        </article>

        <article>
          <label>Jumlah Kecamatan</label>
          <strong>{formatNumber(kecamatanOptions.length)}</strong>
          <small>Kecamatan terdaftar</small>
        </article>
      </section>

      {/* DAFTAR ELIGIBLE */}
      <section className="workspace">
        <div className="tablebox">
          <div className="tabletitle">
            <div>
              <h2>Daftar Eligible</h2>
              <p>
                Daftar keluarga berdasarkan hasil identifikasi
                Monitoring SPKRT.
              </p>
            </div>

            <span>
              {formatNumber(filteredRows.length)} baris data
            </span>
          </div>
        </div>

        {/* FILTER */}
        <div
          className="filters"
          style={{
            gridTemplateColumns:
              "minmax(220px, 1.4fr) repeat(2, minmax(160px, .9fr)) auto",
          }}
        >
          <input
            type="text"
            placeholder="Cari nama PPL/PML, SLS, atau kecamatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filterHasil}
            onChange={(e) => setFilterHasil(e.target.value)}
          >
            <option value="SEMUA">Semua Hasil Identifikasi</option>
            <option value="Eligible">Eligible</option>
            <option value="Tidak Eligible">Tidak Eligible</option>
          </select>

          <select
            value={filterKecamatan}
            onChange={(e) => setFilterKecamatan(e.target.value)}
          >
            <option value="SEMUA">Semua Kecamatan</option>
            {kecamatanOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button className="reset" onClick={resetFilter}>
            ↻ Reset Filter
          </button>
        </div>

        {/* TABEL */}
        <div className="tablebox">
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <SortHeader label="ID SLS" field="kode_sls" />
                  <SortHeader label="PPL" field="ppl" />
                  <SortHeader label="PML" field="pml" />
                  <SortHeader label="NAMA KRT" field="nama_krt" />
                  <SortHeader
                    label="HASIL IDENTIFIKASI"
                    field="hasil_identifikasi"
                  />
                  <SortHeader
                    label="NAMA KRT TERPILIH"
                    field="nama_krt_terpilih"
                  />
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="empty">
                      Memuat data eligible...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={6} className="empty">
                      {error}
                    </td>
                  </tr>
                ) : currentRows.length > 0 ? (
                  currentRows.map((r, i) => (
                    <tr
                      key={
                        r.eligible_key ??
                        `${r.kode_sls}-${r.no_urut_keluarga}-${i}`
                      }
                    >
                      <td className="code">
                        {r.kode_sls || "-"}
                      </td>
                      <td>{r.ppl.toUpperCase() || "-"}</td>
                      <td>{r.pml.toUpperCase() || "-"}</td>
                      <td>
                        <b>{r.nama_krt || "-"}</b>
                      </td>
                      <td>{r.hasil_identifikasi_display}</td>
                      <td>{r.nama_krt_terpilih || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="empty">
                      Tidak ada data yang sesuai dengan filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {!loading && (
            <div className="pager">
              <div>
                <span>
                  Menampilkan{" "}
                  {sortedRows.length === 0
                    ? 0
                    : (page - 1) * PAGE_SIZE + 1}
                  {" - "}
                  {Math.min(
                    page * PAGE_SIZE,
                    sortedRows.length
                  )}
                  {" dari "}
                  {formatNumber(sortedRows.length)} data
                </span>

                <select
                  value={PAGE_SIZE}
                  disabled
                  aria-label="Jumlah data per halaman"
                >
                  <option value={PAGE_SIZE}>
                    {PAGE_SIZE} baris
                  </option>
                </select>
              </div>

              <div className="pages">
                <button
                  onClick={() => setPage(1)}
                  disabled={page <= 1}
                >
                  «
                </button>

                <button
                  onClick={() =>
                    setPage((p) => Math.max(1, p - 1))
                  }
                  disabled={page <= 1}
                >
                  ‹
                </button>

                <span>
                  {page} / {totalPages}
                </span>

                <button
                  onClick={() =>
                    setPage((p) =>
                      Math.min(totalPages, p + 1)
                    )
                  }
                  disabled={page >= totalPages}
                >
                  ›
                </button>

                <button
                  onClick={() => setPage(totalPages)}
                  disabled={page >= totalPages}
                >
                  »
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="footnote">
        MONITORING PEMUTAKHIRAN · KAPUAS HULU
      </div>
    </main>
  );
}
