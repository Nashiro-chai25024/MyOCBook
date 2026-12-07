/**
 * アプリ内蔵辞書データの共通型定義。
 */

export type CategoryKey =
  | "flower"
  | "stone"
  | "constellation"
  | "color"
  | "idea";

export interface DictionaryRow {
  col1: string;
  col2: string;
  col3: string;
  colorHex?: string;
  colorHexes?: string[];
  group?: string;
}

export interface CategoryConfig {
  title: string;
  headers: [string, string, string];
  filters?: string[];
  rows: DictionaryRow[];
}
