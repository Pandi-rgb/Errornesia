import * as vscode from 'vscode';
import type { DiagnosticInput } from './types';

export function normalisasiKodeDiagnostik(
  kode: vscode.Diagnostic['code'],
): string | number | undefined {
  if (kode === undefined) {
    return undefined;
  }
  if (typeof kode === 'object') {
    return kode.value;
  }
  return kode;
}

export function ubahKeMasukanDiagnostik(
  idBahasa: string,
  diagnostik: vscode.Diagnostic,
): DiagnosticInput {
  return {
    languageId: idBahasa,
    source: diagnostik.source,
    code: normalisasiKodeDiagnostik(diagnostik.code),
    message: diagnostik.message,
  };
}

export function cariDiagnostikDiPosisi(
  dokumen: vscode.TextDocument,
  posisi: vscode.Position,
): vscode.Diagnostic | undefined {
  const daftarDiagnostik = vscode.languages.getDiagnostics(dokumen.uri);
  return daftarDiagnostik.find((item) => item.range.contains(posisi));
}