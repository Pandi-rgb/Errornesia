import * as fs from "node:fs/promises";
import * as path from "node:path";
import type { ErrorsFile, IndexedRule, PackMetadata } from "./types";

export interface PackIndex {
  bySourceAndCode: Map<string, IndexedRule[]>;
  byLanguage: Map<string, IndexedRule[]>;
  allRules: IndexedRule[];
  warnings: string[];
}

export async function loadKnowledgePacks(
  knowledgeBaseDir: string,
  enabledPacks: string[],
): Promise<PackIndex> {
  const index: PackIndex = {
    bySourceAndCode: new Map(),
    byLanguage: new Map(),
    allRules: [],
    warnings: [],
  };

  let entries: string[];
  try {
    entries = await fs.readdir(knowledgeBaseDir);
  } catch (err) {
    index.warnings.push(`Gagal membaca folder knowledge-base: ${String(err)}`);
    return index;
  }

  const allowAll = enabledPacks.includes("*");

  for (const folder of entries) {
    if (!allowAll && !enabledPacks.includes(folder)) {
      continue;
    }

    const packDir = path.join(knowledgeBaseDir, folder);
    const metaPath = path.join(packDir, "metadata.json");
    const errorsPath = path.join(packDir, "errors.json");

    let metadata: PackMetadata;
    let errorsFile: ErrorsFile;

    try {
      const [metaRaw, errorsRaw] = await Promise.all([
        fs.readFile(metaPath, "utf-8"),
        fs.readFile(errorsPath, "utf-8"),
      ]);
      metadata = JSON.parse(metaRaw) as PackMetadata;
      errorsFile = JSON.parse(errorsRaw) as ErrorsFile;
    } catch (err) {
      index.warnings.push(
        `Pack "${folder}" dilewati karena gagal dibaca: ${String(err)}`,
      );
      continue;
    }

    for (const rule of errorsFile.errors ?? []) {
      let compiledRegex: RegExp | undefined;
      if (rule.match.type === "regex" && rule.match.pattern) {
        try {
          const flags = rule.match.caseSensitive ? "" : "i";
          compiledRegex = new RegExp(rule.match.pattern, flags);
        } catch (err) {
          index.warnings.push(
            `Regex invalid pada rule "${rule.id}": ${String(err)}`,
          );
          continue;
        }
      }

      const indexed: IndexedRule = { rule, metadata, compiledRegex };
      index.allRules.push(indexed);

      if (rule.code !== null && rule.source !== "*") {
        const key = `${rule.source.toLowerCase()}::${String(rule.code).toLowerCase()}`;
        const list = index.bySourceAndCode.get(key) ?? [];
        list.push(indexed);
        index.bySourceAndCode.set(key, list);
      }

      for (const lang of metadata.appliesToLanguages) {
        const key = lang.toLowerCase();
        const list = index.byLanguage.get(key) ?? [];
        list.push(indexed);
        index.byLanguage.set(key, list);
      }
    }
  }

  return index;
}
