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
