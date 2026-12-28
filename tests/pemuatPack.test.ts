import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { loadKnowledgePacks } from "../src/core/packLoader";

const FOLDER_PENGETAHUAN = path.join(process.cwd(), "knowledge-base");

describe("loadKnowledgePacks (Pemuat Knowledge Pack)", () => {
  it("memuat 3 pack utama dan seluruh 30 aturan", async () => {
    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, [
      "javascript",
      "typescript",
      "react",
    ]);

    expect(indeks.warnings).toHaveLength(0);
    expect(indeks.allRules.length).toBe(30);
  });

  it("hanya memuat pack yang diaktifkan di enabledPacks", async () => {
    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, ["typescript"]);

    expect(indeks.allRules.length).toBe(10);
    expect(
      indeks.allRules.every((item) => item.rule.pack === "typescript"),
    ).toBe(true);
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
