import * as path from "node:path";
import * as vscode from "vscode";
import { ambilKonfigurasi } from "./core/konfigurasi";
import { RuleMatcher } from "./core/matcher";
import { loadKnowledgePacks } from "./core/packLoader";
import {
  cariDiagnostikDiPosisi,
  ubahKeMasukanDiagnostik,
} from "./core/pendengarDiagnostik";
import { PanelPenjelasan } from "./ui/panelPenjelasan";
import { buatPenyediaHover } from "./ui/penyediaHover";
import { catatInfo, catatPeringatan } from "./utils/pencatatLog";

const BAHASA_DIDUKUNG = [
  "javascript",
  "javascriptreact",
  "typescript",
  "typescriptreact",
];

export async function activate(
  konteks: vscode.ExtensionContext,
): Promise<void> {
  const folderBasisPengetahuan = path.join(
    konteks.extensionPath,
    "knowledge-base",
  );
  const konfigurasi = ambilKonfigurasi();
  const indeksAwal = await loadKnowledgePacks(
    folderBasisPengetahuan,
    konfigurasi.packAktif,
  );
  const pencocok = new RuleMatcher(indeksAwal);
  const panel = new PanelPenjelasan();

  for (const peringatan of indeksAwal.warnings) {
    catatPeringatan(peringatan);
  }
  catatInfo(
    `ErrorNesia aktif dengan ${indeksAwal.allRules.length} aturan error.`,
  );

  const daftarHover = vscode.languages.registerHoverProvider(
    BAHASA_DIDUKUNG,
    buatPenyediaHover(pencocok),
  );

  const perintahJelaskan = vscode.commands.registerCommand(
    "errornesia.explainCurrentDiagnostic",
    () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showInformationMessage("Tidak ada editor aktif.");
        return;
      }

      const diagnostik = cariDiagnostikDiPosisi(
        editor.document,
        editor.selection.active,
      );
      if (!diagnostik) {
        vscode.window.showInformationMessage(
          "Tidak ada diagnostic di posisi kursor saat ini.",
        );
        return;
      }

      const masukan = ubahKeMasukanDiagnostik(
        editor.document.languageId,
        diagnostik,
      );
      const hasilCocok = pencocok.match(masukan);
      panel.tampilkan(masukan, hasilCocok);
    },
  );

  const perintahMuatUlang = vscode.commands.registerCommand(
    "errornesia.reloadPacks",
    async () => {
      const konfigurasiBaru = ambilKonfigurasi();
      const indeksBaru = await loadKnowledgePacks(
        folderBasisPengetahuan,
        konfigurasiBaru.packAktif,
      );
      pencocok.updateIndex(indeksBaru);
      for (const peringatan of indeksBaru.warnings) {
        catatPeringatan(peringatan);
      }
      vscode.window.showInformationMessage(
        `ErrorNesia: ${indeksBaru.allRules.length} aturan berhasil dimuat ulang.`,
      );
    },
  );

  konteks.subscriptions.push(daftarHover, perintahJelaskan, perintahMuatUlang);
}

export function deactivate(): void {
  catatInfo("ErrorNesia dinonaktifkan.");
}
