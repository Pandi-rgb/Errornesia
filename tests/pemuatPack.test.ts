import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { loadKnowledgePacks } from "../src/core/packLoader";
import type { ErrorsFile, PackMetadata } from "../src/core/types";

const FOLDER_PENGETAHUAN = path.join(process.cwd(), "knowledge-base");
const LOKASI_SKEMA_META = path.join(
  process.cwd(),
  "schemas",
  "metadata.schema.json",
);
const LOKASI_SKEMA_ERROR = path.join(
  process.cwd(),
  "schemas",
  "errors.schema.json",
);

interface DataBerkasPack {
  namaFolder: string;
  metadata: PackMetadata;
  dataError: ErrorsFile;
}

async function ambilDaftarFolderPack(folderBasis: string): Promise<string[]> {
  const daftarEntri = await fs.readdir(folderBasis, { withFileTypes: true });
  return daftarEntri
    .filter((entri) => entri.isDirectory())
    .map((entri) => entri.name)
    .sort();
}

async function bacaBerkasPack(
  folderBasis: string,
  namaFolder: string,
): Promise<DataBerkasPack> {
  const folderPack = path.join(folderBasis, namaFolder);
  const [metaMentah, errorMentah] = await Promise.all([
    fs.readFile(path.join(folderPack, "metadata.json"), "utf-8"),
    fs.readFile(path.join(folderPack, "errors.json"), "utf-8"),
  ]);

  return {
    namaFolder,
    metadata: JSON.parse(metaMentah) as PackMetadata,
    dataError: JSON.parse(errorMentah) as ErrorsFile,
  };
}

async function bacaSemuaPack(folderBasis: string): Promise<DataBerkasPack[]> {
  const daftarFolder = await ambilDaftarFolderPack(folderBasis);
  return Promise.all(
    daftarFolder.map((namaFolder) => bacaBerkasPack(folderBasis, namaFolder)),
  );
}

function hitungTotalAturan(daftarPack: DataBerkasPack[]): number {
  return daftarPack.reduce(
    (total, pack) => total + pack.dataError.errors.length,
    0,
  );
}

function cariIdDuplikat(daftarId: string[]): string[] {
  const sudahTerlihat = new Set<string>();
  const idDuplikat = new Set<string>();

  for (const id of daftarId) {
    if (sudahTerlihat.has(id)) {
      idDuplikat.add(id);
    } else {
      sudahTerlihat.add(id);
    }
  }

  return Array.from(idDuplikat);
}

async function buatValidatorSkema() {
  const ajv = new Ajv2020({ allErrors: true });
  addFormats(ajv);

  const [skemaMetaMentah, skemaErrorMentah] = await Promise.all([
    fs.readFile(LOKASI_SKEMA_META, "utf-8"),
    fs.readFile(LOKASI_SKEMA_ERROR, "utf-8"),
  ]);

  const skemaMeta = JSON.parse(skemaMetaMentah);
  const skemaError = JSON.parse(skemaErrorMentah);

  return {
    cekMetadata: ajv.compile(skemaMeta),
    cekBerkasError: ajv.compile(skemaError),
  };
}

describe("loadKnowledgePacks (Pemuat Knowledge Pack)", () => {
  it("memuat seluruh pack yang tersedia sesuai jumlah aturan pada file JSON", async () => {
    const daftarPack = await bacaSemuaPack(FOLDER_PENGETAHUAN);
    const daftarNamaPack = daftarPack.map((pack) => pack.namaFolder);
    const totalAturanDiharapkan = hitungTotalAturan(daftarPack);
    const idDiharapkan = daftarPack.flatMap((pack) =>
      pack.dataError.errors.map((aturan) => aturan.id),
    );

    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, daftarNamaPack);

    expect(daftarPack.length).toBeGreaterThan(0);
    expect(totalAturanDiharapkan).toBeGreaterThan(0);
    expect(indeks.warnings).toHaveLength(0);
    expect(indeks.allRules).toHaveLength(totalAturanDiharapkan);
    expect(indeks.allRules.map((item) => item.rule.id).sort()).toEqual(
      [...idDiharapkan].sort(),
    );
  });

  it("hanya memuat pack yang diaktifkan di enabledPacks secara dinamis", async () => {
    const packPilihan = "typescript";
    const dataPack = await bacaBerkasPack(FOLDER_PENGETAHUAN, packPilihan);
    const idDiharapkan = dataPack.dataError.errors.map((aturan) => aturan.id);

    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, [packPilihan]);
    const indeksKosong = await loadKnowledgePacks(FOLDER_PENGETAHUAN, []);

    expect(dataPack.dataError.errors.length).toBeGreaterThan(0);
    expect(indeks.warnings).toHaveLength(0);
    expect(indeks.allRules).toHaveLength(dataPack.dataError.errors.length);
    expect(
      indeks.allRules.every((item) => item.rule.pack === packPilihan),
    ).toBe(true);
    expect(indeks.allRules.map((item) => item.rule.id).sort()).toEqual(
      [...idDiharapkan].sort(),
    );
    expect(indeksKosong.warnings).toHaveLength(0);
    expect(indeksKosong.allRules).toHaveLength(0);
  });

  it("memastikan tidak ada ID diagnostic yang duplikat di seluruh pack", async () => {
    const daftarPack = await bacaSemuaPack(FOLDER_PENGETAHUAN);
    const daftarIdBerkas = daftarPack.flatMap((pack) =>
      pack.dataError.errors.map((aturan) => aturan.id),
    );

    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, ["*"]);
    const daftarIdTermuat = indeks.allRules.map((item) => item.rule.id);

    expect(indeks.warnings).toHaveLength(0);
    expect(cariIdDuplikat(daftarIdBerkas)).toEqual([]);
    expect(cariIdDuplikat(daftarIdTermuat)).toEqual([]);
  });

  it("mendeteksi ID diagnostic yang duplikat", () => {
    const daftarIdUji = [
      "typescript.ts.2322",
      "javascript.eslint.no-undef",
      "typescript.ts.2322",
    ];

    expect(cariIdDuplikat(daftarIdUji)).toEqual(["typescript.ts.2322"]);
  });

  it("memastikan seluruh metadata dan diagnostic memenuhi skema proyek serta konsistensi pack", async () => {
    const { cekMetadata, cekBerkasError } = await buatValidatorSkema();
    const daftarPack = await bacaSemuaPack(FOLDER_PENGETAHUAN);

    expect(daftarPack.length).toBeGreaterThan(0);

    for (const pack of daftarPack) {
      const metadataValid = cekMetadata(pack.metadata);
      expect(
        metadataValid,
        `${pack.namaFolder}/metadata.json tidak valid: ${JSON.stringify(cekMetadata.errors)}`,
      ).toBe(true);

      const errorValid = cekBerkasError(pack.dataError);
      expect(
        errorValid,
        `${pack.namaFolder}/errors.json tidak valid: ${JSON.stringify(cekBerkasError.errors)}`,
      ).toBe(true);

      expect(pack.metadata.id).toBe(pack.namaFolder);
      expect(pack.dataError.packId).toBe(pack.metadata.id);

      for (const aturan of pack.dataError.errors) {
        expect(aturan.pack).toBe(pack.metadata.id);
      }
    }
  });

  it("mendeteksi diagnostic dengan struktur tidak valid terhadap skema proyek", async () => {
    const { cekBerkasError } = await buatValidatorSkema();

    const dataPropertiKurang = {
      packId: "typescript",
      locale: "id",
      errors: [
        {
          id: "typescript.ts.9999",
          pack: "typescript",
          category: "language",
          source: "ts",
          code: 9999,
          match: { type: "substring", pattern: "contoh error" },
          title: "Judul contoh",
        },
      ],
    };

    const dataRegexTanpaPola = {
      packId: "typescript",
      locale: "id",
      errors: [
        {
          id: "typescript.ts.9998",
          pack: "typescript",
          category: "language",
          source: "ts",
          code: 9998,
          match: { type: "regex" },
          title: "Judul contoh regex",
          simpleExplanation: "Penjelasan sederhana untuk pengujian skema.",
          technicalExplanation: "Penjelasan teknis untuk pengujian skema.",
          possibleCauses: ["Penyebab pengujian"],
          solutions: ["Solusi pengujian"],
        },
      ],
    };

    expect(cekBerkasError(dataPropertiKurang)).toBe(false);
    expect(cekBerkasError.errors?.length).toBeGreaterThan(0);

    expect(cekBerkasError(dataRegexTanpaPola)).toBe(false);
    expect(cekBerkasError.errors?.length).toBeGreaterThan(0);
  });

  it("tetap aman dan mencatat peringatan saat ada JSON rusak atau regex invalid", async () => {
    const folderSementara = await fs.mkdtemp(
      path.join(os.tmpdir(), "errornesia-test-"),
    );
    try {
      const packRusak = path.join(folderSementara, "rusak");
      const packRegex = path.join(folderSementara, "regex-salah");
      await fs.mkdir(packRusak, { recursive: true });
      await fs.mkdir(packRegex, { recursive: true });

      await fs.writeFile(
        path.join(packRusak, "metadata.json"),
        "{ json tidak valid",
      );
      await fs.writeFile(path.join(packRusak, "errors.json"), "{}");

      await fs.writeFile(
        path.join(packRegex, "metadata.json"),
        JSON.stringify({
          id: "regex-salah",
          name: "Tes",
          category: "language",
          locale: "id",
          version: "0.1.0",
          description: "Pack untuk uji regex invalid",
          appliesToLanguages: ["javascript"],
          maintainers: ["tester"],
        }),
      );
      await fs.writeFile(
        path.join(packRegex, "errors.json"),
        JSON.stringify({
          packId: "regex-salah",
          locale: "id",
          errors: [
            {
              id: "regex-salah.test.invalid",
              pack: "regex-salah",
              category: "language",
              source: "test",
              code: "1",
              match: { type: "regex", pattern: "[regex tidak ditutup" },
              title: "Regex rusak",
              simpleExplanation: "Penjelasan sederhana untuk pengujian.",
              technicalExplanation: "Penjelasan teknis untuk pengujian.",
              possibleCauses: ["Pola regex salah"],
              solutions: ["Perbaiki pola regex"],
            },
          ],
        }),
      );

      const indeks = await loadKnowledgePacks(folderSementara, ["*"]);

      expect(indeks.allRules).toHaveLength(0);
      expect(indeks.warnings.length).toBe(2);
    } finally {
      await fs.rm(folderSementara, { recursive: true, force: true });
    }
  });
});
