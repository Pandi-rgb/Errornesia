import * as vscode from 'vscode';

export interface KonfigurasiErrorNesia {
  aktif: boolean;
  modeTampilan: 'panel' | 'hover' | 'both';
  packAktif: string[];
  bahasa: string;
  tampilkanDetailTeknis: boolean;
}

export function ambilKonfigurasi(): KonfigurasiErrorNesia {
  const pengaturan = vscode.workspace.getConfiguration('errornesia');
  return {
    aktif: pengaturan.get<boolean>('enabled', true),
    modeTampilan: pengaturan.get<'panel' | 'hover' | 'both'>('displayMode', 'both'),
    packAktif: pengaturan.get<string[]>('enabledPacks', ['javascript', 'typescript', 'react']),
    bahasa: pengaturan.get<string>('locale', 'id'),
    tampilkanDetailTeknis: pengaturan.get<boolean>('showTechnicalDetails', true),
  };
}