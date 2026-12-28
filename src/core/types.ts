export type PackCategory =
  | "language"
  | "framework"
  | "library"
  | "linter"
  | "compiler";

export type MatchType = "exact" | "substring" | "regex" | "code-only";

export type SeverityHint = "error" | "warning" | "information" | "hint";

export interface PackMetadata {
  id: string;
  name: string;
  category: PackCategory;
  locale: string;
  version: string;
  description: string;
  appliesToLanguages: string[];
  sourceHints?: string[];
  maintainers: string[];
  references?: string[];
}

export interface MatchRule {
  type: MatchType;
  pattern?: string;
  caseSensitive?: boolean;
}

export interface ErrorExample {
  language: string;
  description?: string;
  before: string;
  after: string;
}

export interface ErrorRule {
  id: string;
  pack: string;
  category: PackCategory;
  source: string;
  code: string | number | null;
  match: MatchRule;
  title: string;
  simpleExplanation: string;
  technicalExplanation: string;
  possibleCauses: string[];
  solutions: string[];
  examples?: ErrorExample[];
  references?: string[];
  severityHint?: SeverityHint;
  tags?: string[];
}

export interface ErrorsFile {
  packId: string;
  locale: string;
  errors: ErrorRule[];
}

export interface IndexedRule {
  rule: ErrorRule;
  metadata: PackMetadata;
  compiledRegex?: RegExp;
}

export interface DiagnosticInput {
  languageId: string;
  source?: string;
  code?: string | number;
  message: string;
}

export interface MatchResult {
  rule: ErrorRule;
  metadata: PackMetadata;
  score: number;
  captures?: string[];
}
