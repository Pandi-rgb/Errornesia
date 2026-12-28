import * as vscode from 'vscode';
import { ambilKonfigurasi } from '../core/konfigurasi';
import { RuleMatcher } from '../core/matcher';
import { cariDiagnostikDiPosisi, ubahKeMasukanDiagnostik } from '../core/pendengarDiagnostik';

export function buatPenyediaHover(pencocok: RuleMatcher): vscode.HoverProvider {
  return {
    provideHover(dokumen, posisi) {
      const konfigurasi = ambilKonfigurasi();
      if (!konfigurasi.aktif || konfigurasi.modeTampilan === 'panel') {
        return undefined;
      }

      const diagnostik = cariDiagnostikDiPosisi(dokumen, posisi);
      if (!diagnostik) {
        return undefined;
      }

      const hasilCocok = pencocok.match(ubahKeMasukanDiagnostik(dokumen.languageId, diagnostik));
      if (!hasilCocok) {
        return undefined;
      }

      const konten = new vscode.MarkdownString();
      konten.appendMarkdown(`**ErrorNesia — ${hasilCocok.rule.title}**\n\n`);
      konten.appendMarkdown(`${hasilCocok.rule.simpleExplanation}\n\n`);
      konten.appendMarkdown(`*Solusi cepat:* ${hasilCocok.rule.solutions[0]}`);
      return new vscode.Hover(konten, diagnostik.range);
    },
  };
}