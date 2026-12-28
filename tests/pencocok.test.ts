import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { RuleMatcher } from "../src/core/matcher";
import { loadKnowledgePacks } from "../src/core/packLoader";

const FOLDER_PENGETAHUAN = path.join(process.cwd(), "knowledge-base");

describe("RuleMatcher (Pencocok Aturan)", () => {
  it("mencocokkan error TypeScript TS2322 dengan skor tertinggi", async () => {
    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, [
      "javascript",
      "typescript",
      "react",
    ]);
    const pencocok = new RuleMatcher(indeks);

    const hasil = pencocok.match({
      languageId: "typescript",
      source: "ts",
      code: 2322,
      message: "Type 'string' is not assignable to type 'number'.",
    });

    expect(hasil).not.toBeNull();
    expect(hasil?.rule.id).toBe("typescript.ts.2322");
    expect(hasil?.score).toBe(100);
  });

  it("memprioritaskan aturan React pada file tsx", async () => {
    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, [
      "javascript",
      "typescript",
      "react",
    ]);
    const pencocok = new RuleMatcher(indeks);

    const hasil = pencocok.match({
      languageId: "typescriptreact",
      source: "eslint",
      code: "react-hooks/rules-of-hooks",
      message: 'React Hook "useState" is called conditionally.',
    });

    expect(hasil).not.toBeNull();
    expect(hasil?.rule.id).toBe("react.eslint.rules-of-hooks");
  });

  it("mengembalikan null jika error belum terdaftar", async () => {
    const indeks = await loadKnowledgePacks(FOLDER_PENGETAHUAN, [
      "javascript",
      "typescript",
      "react",
    ]);
    const pencocok = new RuleMatcher(indeks);

    const hasil = pencocok.match({
      languageId: "typescript",
      source: "ts",
      code: 99999,
      message: "Completely unknown error message.",
    });

    expect(hasil).toBeNull();
  });
});
