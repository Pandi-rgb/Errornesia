import * as vscode from "vscode";

let saluranLog: vscode.OutputChannel | undefined;

export function ambilPencatatLog(): vscode.OutputChannel {
  if (!saluranLog) {
    saluranLog = vscode.window.createOutputChannel("ErrorNesia");
  }
  return saluranLog;
}

export function catatInfo(pesan: string): void {
  ambilPencatatLog().appendLine(`[INFO] ${pesan}`);
}

export function catatPeringatan(pesan: string): void {
  ambilPencatatLog().appendLine(`[PERINGATAN] ${pesan}`);
}

export function catatError(pesan: string, kesalahan?: unknown): void {
  const detail =
    kesalahan instanceof Error ? kesalahan.message : String(kesalahan ?? "");
  ambilPencatatLog().appendLine(
    `[ERROR] ${pesan}${detail ? `: ${detail}` : ""}`,
  );
}
