import type { PackIndex } from "./packLoader";
import type { DiagnosticInput, IndexedRule, MatchResult } from "./types";

function testMessage(
  entry: IndexedRule,
  message: string,
): { matched: boolean; captures?: string[] } {
  const { type, pattern, caseSensitive } = entry.rule.match;

  if (type === "code-only") {
    return { matched: true };
  }
  if (!pattern) {
    return { matched: false };
  }

  if (type === "regex") {
    if (!entry.compiledRegex) {
      return { matched: false };
    }
    const result = entry.compiledRegex.exec(message);
    return result
      ? { matched: true, captures: result.slice(1) }
      : { matched: false };
  }

  const hay = caseSensitive ? message : message.toLowerCase();
  const needle = caseSensitive ? pattern : pattern.toLowerCase();

  if (type === "exact") {
    return { matched: hay === needle };
  }
  return { matched: hay.includes(needle) };
}

function sourceMatches(ruleSource: string, diagSource?: string): boolean {
  if (ruleSource === "*") {
    return true;
  }
  if (!diagSource) {
    return false;
  }
  return ruleSource.toLowerCase() === diagSource.toLowerCase();
}

function codeMatches(
  ruleCode: string | number | null,
  diagCode?: string | number,
): boolean {
  if (ruleCode === null || diagCode === undefined) {
    return false;
  }
  return String(ruleCode).toLowerCase() === String(diagCode).toLowerCase();
}

export class RuleMatcher {
  constructor(private index: PackIndex) {}

  updateIndex(index: PackIndex): void {
    this.index = index;
  }

  match(input: DiagnosticInput): MatchResult | null {
    const candidates = new Set<IndexedRule>();

    if (input.source && input.code !== undefined) {
      const key = `${input.source.toLowerCase()}::${String(input.code).toLowerCase()}`;
      for (const item of this.index.bySourceAndCode.get(key) ?? []) {
        candidates.add(item);
      }
    }

    for (const item of this.index.byLanguage.get(
      input.languageId.toLowerCase(),
    ) ?? []) {
      candidates.add(item);
    }

    let best: MatchResult | null = null;

    for (const entry of candidates) {
      const srcOk =
        sourceMatches(entry.rule.source, input.source) &&
        entry.rule.source !== "*";
      const codeOk = codeMatches(entry.rule.code, input.code);
      const msg = testMessage(entry, input.message);

      if (!msg.matched) {
        continue;
      }

      let score = 0;
      const hasPattern = entry.rule.match.type !== "code-only";

      if (srcOk && codeOk && hasPattern) {
        score = 100;
      } else if (srcOk && codeOk) {
        score = 85;
      } else if (codeOk && hasPattern) {
        score = 75;
      } else if (srcOk && hasPattern) {
        score = 65;
      } else if (hasPattern) {
        score = 50;
      }

      if (score === 0) {
        continue;
      }

      if (
        (entry.metadata.category === "library" ||
          entry.metadata.category === "framework") &&
        entry.metadata.appliesToLanguages.includes(input.languageId)
      ) {
        score += 1;
      }

      if (!best || score > best.score) {
        best = {
          rule: entry.rule,
          metadata: entry.metadata,
          score,
          captures: msg.captures,
        };
      }
    }

    return best;
  }
}
