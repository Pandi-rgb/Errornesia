import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import type { ErrorsFile, PackMetadata } from "../src/core/types";

const AKAR_PROYEK = process.cwd();
const FOLDER_PENGETAHUAN = path.join(AKAR_PROYEK, "knowledge-base");
const LOKASI_SKEMA_META = path.join(
  AKAR_PROYEK,
  "schemas",
  "metadata.schema.json",
);
const LOKASI_SKEMA_ERROR = path.join(
  AKAR_PROYEK,
  "schemas",
  "errors.schema.json",
);

async function jalankanValidasi(): Promise<void> {
  const ajv = new Ajv2020({ allErrors: true });
  addFormats(ajv);

  const skemaMeta = JSON.parse(await fs.readFile(LOKASI_SKEMA_META, "utf-8"));
  const skemaError = JSON.parse(await fs.readFile(LOKASI_SKEMA_ERROR, "utf-8"));

  const cekMeta = ajv.compile(skemaMeta);
  const cekError = ajv.compile(skemaError);

  const daftarFolder = await fs.readdir(FOLDER_PENGETAHUAN);
  const kumpulanIdUnik = new Set<string>();
  let ditemukanKesalahan = false;
  let jumlahAturan = 0;

  for (const namaFolder of daftarFolder) {
    const lokasiPack = path.join(FOLDER_PENGETAHUAN, namaFolder);
    const infoFolder = await fs.stat(lokasiPack);
    if (!infoFolder.isDirectory()) {
      continue;
    }

    const lokasiMeta = path.join(lokasiPack, "metadata.json");
    const lokasiError = path.join(lokasiPack, "errors.json");

    let dataMeta: PackMetadata;
    let dataError: ErrorsFile;

    try {
      dataMeta = JSON.parse(
        await fs.readFile(lokasiMeta, "utf-8"),
      ) as PackMetadata;
      dataError = JSON.parse(
        await fs.readFile(lokasiError, "utf-8"),
      ) as ErrorsFile;
    } catch (kesalahan) {
      console.error(
        `[GAGAL] ${namaFolder}: tidak bisa membaca file JSON (${String(kesalahan)})`,
      );
      ditemukanKesalahan = true;
      continue;
    }

    if (!cekMeta(dataMeta)) {
      console.error(`[GAGAL] ${namaFolder}/metadata.json:`, cekMeta.errors);
      ditemukanKesalahan = true;
    }

    if (!cekError(dataError)) {
      console.error(`[GAGAL] ${namaFolder}/errors.json:`, cekError.errors);
      ditemukanKesalahan = true;
    }

    if (dataMeta.id !== namaFolder) {
      console.error(
        `[GAGAL] ${namaFolder}: metadata.id ("${dataMeta.id}") harus sama dengan nama folder.`,
      );
      ditemukanKesalahan = true;
    }

    if (dataError.packId !== dataMeta.id) {
      console.error(
        `[GAGAL] ${namaFolder}: errors.packId ("${dataError.packId}") tidak sama dengan metadata.id.`,
      );
      ditemukanKesalahan = true;
    }

    const daftarKunciLokal = new Set<string>();

    for (const aturan of dataError.errors ?? []) {
      jumlahAturan += 1;

      if (kumpulanIdUnik.has(aturan.id)) {
        console.error(`[GAGAL] ID duplikat ditemukan: "${aturan.id}"`);
        ditemukanKesalahan = true;
      }
      kumpulanIdUnik.add(aturan.id);

      if (aturan.pack !== dataMeta.id) {
        console.error(
          `[GAGAL] ${aturan.id}: field pack ("${aturan.pack}") tidak cocok dengan "${dataMeta.id}".`,
        );
        ditemukanKesalahan = true;
      }

      if (aturan.match.type === "regex" && aturan.match.pattern) {
        try {
          new RegExp(
            aturan.match.pattern,
            aturan.match.caseSensitive ? "" : "i",
          );
        } catch (kesalahan) {
          console.error(
            `[GAGAL] ${aturan.id}: pola regex tidak valid (${String(kesalahan)})`,
          );
          ditemukanKesalahan = true;
        }
      }

      const kunciAturan = `${aturan.source}::${String(aturan.code)}::${aturan.match.pattern ?? ""}`;
      if (daftarKunciLokal.has(kunciAturan)) {
        console.error(
          `[PERINGATAN] ${namaFolder}: potensi aturan ganda pada "${aturan.id}"`,
        );
      }
      daftarKunciLokal.add(kunciAturan);
    }
  }

  if (ditemukanKesalahan) {
    process.exit(1);
  }
  console.log(
    `[BERHASIL] Validasi selesai: ${kumpulanIdUnik.size} ID unik, ${jumlahAturan} aturan valid.`,
  );
}

jalankanValidasi().catch((kesalahan) => {
  console.error(kesalahan);
  process.exit(1);
});
