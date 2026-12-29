import * as fs from "node:fs/promises";
import * as path from "node:path";
import type { ErrorsFile, PackMetadata } from "../src/core/types";

const AKAR_PROYEK = process.cwd();
const FOLDER_PENGETAHUAN = path.join(AKAR_PROYEK, "knowledge-base");

// Hanya mendeteksi pack untuk bahasa JS, TS, JSX, dan TSX
const BAHASA_DIDUKUNG = new Set([
  "javascript",
  "javascriptreact",
  "typescript",
  "typescriptreact",
]);

const LABEL_CAKUPAN: Record<string, string> = {
  javascript: "JS / JSX",
  typescript: "TS / TSX",
  react: "JSX / TSX / Hooks",
};

interface RingkasanPack {
  ekosistem: string;
  cakupan: string;
  jumlahAturan: number;
  sumberDiagnostik: string;
}

function buatCakupan(metadata: PackMetadata): string {
  if (LABEL_CAKUPAN[metadata.id]) {
    return LABEL_CAKUPAN[metadata.id];
  }

  const labelBahasa = metadata.appliesToLanguages
    .filter((bahasa) => BAHASA_DIDUKUNG.has(bahasa))
    .map((bahasa) => {
      switch (bahasa) {
        case "javascript":
          return "JS";
        case "javascriptreact":
          return "JSX";
        case "typescript":
          return "TS";
        case "typescriptreact":
          return "TSX";
        default:
          return bahasa;
      }
    });

  return labelBahasa.join(" / ");
}

async function hitungAturanError(): Promise<void> {
  const daftarEntri = await fs.readdir(FOLDER_PENGETAHUAN, {
    withFileTypes: true,
  });
  const hasilRingkasan: RingkasanPack[] = [];
  let totalAturan = 0;

  for (const entri of daftarEntri) {
    if (!entri.isDirectory()) {
      continue;
    }

    const folderPack = path.join(FOLDER_PENGETAHUAN, entri.name);
    const lokasiMeta = path.join(folderPack, "metadata.json");
    const lokasiError = path.join(folderPack, "errors.json");

    let metadata: PackMetadata;
    let dataError: ErrorsFile;

    try {
      const [metaMentah, errorMentah] = await Promise.all([
        fs.readFile(lokasiMeta, "utf-8"),
        fs.readFile(lokasiError, "utf-8"),
      ]);
      metadata = JSON.parse(metaMentah) as PackMetadata;
      dataError = JSON.parse(errorMentah) as ErrorsFile;
    } catch (kesalahan) {
      console.warn(
        `[PERINGATAN] Pack "${entri.name}" dilewati karena gagal dibaca: ${String(kesalahan)}`,
      );
      continue;
    }

    const relevanJsTs = metadata.appliesToLanguages.some((bahasa) =>
      BAHASA_DIDUKUNG.has(bahasa),
    );
    if (!relevanJsTs) {
      continue;
    }

    const jumlahAturan = dataError.errors?.length ?? 0;
    const daftarSumber = Array.from(
      new Set([
        ...(metadata.sourceHints ?? []),
        ...(dataError.errors ?? []).map((aturan) => aturan.source),
      ]),
    );

    totalAturan += jumlahAturan;
    hasilRingkasan.push({
      ekosistem: metadata.name,
      cakupan: buatCakupan(metadata),
      jumlahAturan,
      sumberDiagnostik: daftarSumber.join(", "),
    });
  }

  console.log(`Total aturan error (JS/TS/JSX/TSX): ${totalAturan} aturan\n`);
  console.log(
    "Ekosistem".padEnd(14) +
      "Cakupan".padEnd(20) +
      "Jumlah Aturan".padEnd(16) +
      "Sumber Diagnostic",
  );
  console.log("-".repeat(70));

  for (const baris of hasilRingkasan) {
    console.log(
      baris.ekosistem.padEnd(14) +
        baris.cakupan.padEnd(20) +
        `${baris.jumlahAturan} aturan`.padEnd(16) +
        baris.sumberDiagnostik,
    );
  }
}

hitungAturanError().catch((kesalahan) => {
  console.error("[GAGAL] Tidak dapat menghitung aturan error:", kesalahan);
  process.exit(1);
});
