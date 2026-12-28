import * as crypto from "node:crypto";
import * as vscode from "vscode";
import { ambilKonfigurasi } from "../core/konfigurasi";
import type { DiagnosticInput, MatchResult } from "../core/types";
import { amankanHtml } from "../utils/sanitasi";

// Ganti dengan URL repositori GitHub ErrorNesia milikmu
const URL_REPO_GITHUB = "https://github.com/Pandi-rgb/Errornesia";

function amankanUrlHttp(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function buatUrlUsulanError(diagnostik: DiagnosticInput): string {
  const judul = encodeURIComponent(
    `[Usulan Error] ${diagnostik.source ?? "unknown"} ${diagnostik.code ?? ""}`.trim(),
  );
  const isi = encodeURIComponent(
    [
      "## Detail Diagnostic",
      `- **Bahasa file:** \`${diagnostik.languageId}\``,
      `- **Sumber:** \`${diagnostik.source ?? "-"}\``,
      `- **Kode:** \`${String(diagnostik.code ?? "-")}\``,
      `- **Pesan:** \`${diagnostik.message}\``,
      "",
      "## Usulan Penjelasan Bahasa Indonesia",
      "(Tulis penjelasan sederhana atau solusi jika ada)",
    ].join("\n"),
  );
  return `${URL_REPO_GITHUB}/issues/new?title=${judul}&body=${isi}`;
}

export class PanelPenjelasan {
  private panel: vscode.WebviewPanel | undefined;

  tampilkan(diagnostik: DiagnosticInput, hasilCocok: MatchResult | null): void {
    const kolom = vscode.ViewColumn.Beside;
    if (!this.panel) {
      this.panel = vscode.window.createWebviewPanel(
        "errornesiaExplanation",
        "ErrorNesia",
        kolom,
        { enableScripts: false },
      );
      this.panel.onDidDispose(() => {
        this.panel = undefined;
      });
    } else {
      this.panel.reveal(kolom, true);
    }

    this.panel.webview.html = this.susunHtml(diagnostik, hasilCocok);
  }

  private susunHtml(
    diagnostik: DiagnosticInput,
    hasilCocok: MatchResult | null,
  ): string {
    const nonce = crypto.randomBytes(16).toString("base64");
    const tampilkanTeknis = ambilKonfigurasi().tampilkanDetailTeknis;

    if (!hasilCocok) {
      const tautanUsulan = buatUrlUsulanError(diagnostik);
      return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}';" />
  <style nonce="${nonce}">
    body { font-family: var(--vscode-font-family); padding: 16px; line-height: 1.55; }
    code { background: var(--vscode-textCodeBlock-background); padding: 2px 6px; border-radius: 4px; }
    .tombol {
      display: inline-block;
      margin-top: 12px;
      padding: 8px 14px;
      border-radius: 6px;
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      text-decoration: none;
      font-weight: 500;
    }
    .tombol:hover { background: var(--vscode-button-hoverBackground); }
  </style>
</head>
<body>
  <h2>Belum ada penjelasan untuk error ini</h2>
  <p><strong>Pesan diagnostic:</strong><br/><code>${amankanHtml(diagnostik.message)}</code></p>
  <p>Sumber: <code>${amankanHtml(diagnostik.source ?? "-")}</code> · Kode: <code>${amankanHtml(String(diagnostik.code ?? "-"))}</code></p>
  <p>Error ini belum terdaftar di knowledge pack lokal. Kamu bisa mengusulkan penjelasannya lewat GitHub:</p>
  <a class="tombol" href="${amankanHtml(tautanUsulan)}">Usulkan Penjelasan di GitHub</a>
</body>
</html>`;
    }

    const { rule: aturan, metadata } = hasilCocok;
    const daftarPenyebab = aturan.possibleCauses
      .map((p) => `<li>${amankanHtml(p)}</li>`)
      .join("");
    const daftarSolusi = aturan.solutions
      .map((s) => `<li>${amankanHtml(s)}</li>`)
      .join("");
    const daftarContoh = (aturan.examples ?? [])
      .map(
        (contoh) => `
      <div class="contoh">
        ${contoh.description ? `<p><em>${amankanHtml(contoh.description)}</em></p>` : ""}
        <p><strong>Sebelum:</strong></p>
        <pre><code>${amankanHtml(contoh.before)}</code></pre>
        <p><strong>Sesudah:</strong></p>
        <pre><code>${amankanHtml(contoh.after)}</code></pre>
      </div>`,
      )
      .join("");

    const daftarReferensi = (aturan.references ?? [])
      .map((ref) => amankanUrlHttp(ref))
      .filter((url): url is string => url !== null)
      .map(
        (url) =>
          `<li><a href="${amankanHtml(url)}">${amankanHtml(url)}</a></li>`,
      )
      .join("");

    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}';" />
  <style nonce="${nonce}">
    body { font-family: var(--vscode-font-family); padding: 16px; line-height: 1.55; }
    .lencana {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 99px;
      font-size: 12px;
      background: var(--vscode-badge-background);
      color: var(--vscode-badge-foreground);
      margin-bottom: 8px;
    }
    pre {
      background: var(--vscode-textCodeBlock-background);
      padding: 10px;
      border-radius: 6px;
      overflow-x: auto;
    }
    h3 { margin-top: 18px; margin-bottom: 6px; }
    a { color: var(--vscode-textLink-foreground); }
    a:hover { color: var(--vscode-textLink-activeForeground); }
  </style>
</head>
<body>
  <span class="lencana">${amankanHtml(metadata.name)} · ${amankanHtml(aturan.source)}${aturan.code !== null ? ` (${amankanHtml(String(aturan.code))})` : ""}</span>
  <h2>${amankanHtml(aturan.title)}</h2>
  <h3>Penjelasan Sederhana</h3>
  <p>${amankanHtml(aturan.simpleExplanation)}</p>
  ${tampilkanTeknis ? `<h3>Penjelasan Teknis</h3><p>${amankanHtml(aturan.technicalExplanation)}</p>` : ""}
  <h3>Kemungkinan Penyebab</h3>
  <ul>${daftarPenyebab}</ul>
  <h3>Solusi</h3>
  <ol>${daftarSolusi}</ol>
  ${daftarContoh ? `<h3>Contoh Perbaikan</h3>${daftarContoh}` : ""}
  ${daftarReferensi ? `<h3>Referensi Resmi</h3><ul>${daftarReferensi}</ul>` : ""}
</body>
</html>`;
  }
}
