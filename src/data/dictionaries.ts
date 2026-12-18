/**
 * アプリ内蔵の辞書データ定義（花・石・星・色・アイデア）。
 * 一般的な事実や単語レベルの知識のみを収録し、随時追加・更新しやすい構造にしています。
 */
import { COLOR_ROWS } from "@/data/colors";
import { CONSTELLATION_ROWS } from "@/data/constellations";
import type {
  CategoryConfig,
  CategoryKey,
  DictionaryRow,
} from "@/data/dictionaryTypes";
import { FLOWER_ROWS } from "@/data/flowers";
import { IDEA_ROWS } from "@/data/ideas";
import { STONE_ROWS } from "@/data/stones";

export type { CategoryConfig, CategoryKey, DictionaryRow };

export const DICTIONARY_CONFIG: Record<CategoryKey, CategoryConfig> = {
  flower: {
    title: "辞書 - 花",
    headers: ["花の名前", "色", "花言葉"],
    filters: ["春", "夏", "秋", "冬", "花木・他"],
    rows: FLOWER_ROWS,
  },
  stone: {
    title: "辞書 - 石",
    headers: ["石の名前", "誕生月・分類", "石言葉・意味"],
    rows: STONE_ROWS,
  },
  constellation: {
    title: "辞書 - 星",
    headers: ["星座・星", "時期・分類", "キーワード・特徴"],
    filters: ["黄道12星座", "1等星・主要星", "太陽系・天体", "88星座"],
    rows: CONSTELLATION_ROWS,
  },
  color: {
    title: "辞書 - 色",
    headers: ["色の名前", "コード", "イメージ・分類"],
    filters: ["赤", "黄・橙", "緑", "青", "紫", "茶", "白・灰・黒"],
    rows: COLOR_ROWS,
  },
  idea: {
    title: "辞書 - アイデア",
    headers: ["分類", "語・テーマ", "内容・読み"],
    filters: ["数字", "言語・語彙", "象徴・モチーフ"],
    rows: IDEA_ROWS,
  },
};

export function isCategoryKey(value: string): value is CategoryKey {
  return (
    value === "flower" ||
    value === "stone" ||
    value === "constellation" ||
    value === "color" ||
    value === "idea"
  );
}

export const COLOR_FAMILY_FILTERS = [
  "赤",
  "黄・橙",
  "緑",
  "青",
  "紫",
  "茶",
  "白・灰・黒",
] as const;

/**
 * 16進カラーコード（#RRGGBB）を RGB（0〜255）へ分解します。
 */
function parseHexRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * カラーコード（#RRGGBB）が属する色系統（赤・黄・橙・緑・青・紫・茶・白・灰・黒）を返します。
 */
export function getColorFamilyByHex(hex: string): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return "白・灰・黒";
  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (s < 0.12 || l >= 0.92 || l <= 0.08) {
    return "白・灰・黒";
  }

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  if (h >= 340 || h < 18) {
    return l < 0.35 && s < 0.65 ? "茶" : "赤";
  }
  if (h < 45) {
    return l < 0.48 && s < 0.72 ? "茶" : "黄・橙";
  }
  if (h < 70) return "黄・橙";
  if (h < 165) return "緑";
  if (h < 255) return "青";
  return "紫";
}

/**
 * カラーコード（#RRGGBB）に一致する色辞書の名前を返します（大文字・小文字は区別しません）。
 */
export function findColorNameByHex(hex: string): string | null {
  const normalized = hex.trim().toLowerCase();
  if (!normalized) return null;
  const matched = DICTIONARY_CONFIG.color.rows.find(
    (row) => row.colorHex?.toLowerCase() === normalized
  );
  return matched ? matched.col1 : null;
}

/**
 * カラーコード（#RRGGBB）に一致、または最も近い色辞書の名前を返します。
 */
export function findNearestColorInfoByHex(
  hex: string
): { name: string; isExact: boolean } | null {
  const exact = findColorNameByHex(hex);
  if (exact) return { name: exact, isExact: true };
  const target = parseHexRgb(hex);
  if (!target) return null;

  let bestName: string | null = null;
  let bestDist = Infinity;
  for (const row of DICTIONARY_CONFIG.color.rows) {
    if (!row.colorHex) continue;
    const rgb = parseHexRgb(row.colorHex);
    if (!rgb) continue;
    const dist =
      (target[0] - rgb[0]) ** 2 +
      (target[1] - rgb[1]) ** 2 +
      (target[2] - rgb[2]) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      bestName = row.col1;
    }
  }
  return bestName ? { name: bestName, isExact: false } : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  );
}

/**
 * 1色のみの場合は明るい側〜元の色〜濃い側の3点を作り、複数色の場合はそのままグラデーションの端点配列を返します。
 */
export function buildColorRangeStops(hexes: string[]): string[] {
  const valid = hexes.filter((h) => parseHexRgb(h) !== null);
  if (valid.length === 0) return ["#cccccc", "#888888", "#444444"];
  if (valid.length >= 2) return valid;
  const rgb = parseHexRgb(valid[0])!;
  const lighter = rgbToHex(
    rgb[0] + (255 - rgb[0]) * 0.38,
    rgb[1] + (255 - rgb[1]) * 0.38,
    rgb[2] + (255 - rgb[2]) * 0.38
  );
  const darker = rgbToHex(rgb[0] * 0.62, rgb[1] * 0.62, rgb[2] * 0.62);
  return [lighter, valid[0], darker];
}

/**
 * 色の幅（stops）上の比率（0〜1）に対応する #RRGGBB カラーコードを線形補間で求めます。
 */
export function interpolateHexInRange(hexes: string[], ratio: number): string {
  const stops = buildColorRangeStops(hexes);
  const t = Math.max(0, Math.min(1, ratio));
  const scaled = t * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  const a = parseHexRgb(stops[idx]) ?? [136, 136, 136];
  const b = parseHexRgb(stops[idx + 1]) ?? [136, 136, 136];
  return rgbToHex(
    a[0] + (b[0] - a[0]) * localT,
    a[1] + (b[1] - a[1]) * localT,
    a[2] + (b[2] - a[2]) * localT
  );
}
