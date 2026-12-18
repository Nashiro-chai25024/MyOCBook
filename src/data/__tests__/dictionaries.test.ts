/**
 * dictionaries.ts の内蔵辞書データ整合性チェック。
 */
import { describe, expect, it } from "vitest";
import {
  DICTIONARY_CONFIG,
  buildColorRangeStops,
  findNearestColorInfoByHex,
  getColorFamilyByHex,
  interpolateHexInRange,
  type CategoryKey,
} from "@/data/dictionaries";
import { isValidHexColor } from "@/lib/storage";

describe("DICTIONARY_CONFIG", () => {
  const categories = Object.keys(DICTIONARY_CONFIG) as CategoryKey[];

  it("全カテゴリに1件以上のデータがあり、必須列が空でない", () => {
    expect(categories).toEqual([
      "flower",
      "stone",
      "constellation",
      "color",
      "idea",
    ]);

    for (const key of categories) {
      const config = DICTIONARY_CONFIG[key];
      expect(config.rows.length).toBeGreaterThan(0);

      for (const row of config.rows) {
        expect(row.col1.trim().length).toBeGreaterThan(0);
        expect(row.col2.trim().length).toBeGreaterThan(0);
        expect(row.col3.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("目標収録数を満たしている（花200種以上・色200色以上・石50種以上・アイデア50件以上）", () => {
    expect(DICTIONARY_CONFIG.flower.rows.length).toBeGreaterThanOrEqual(200);
    expect(DICTIONARY_CONFIG.color.rows.length).toBeGreaterThanOrEqual(200);
    expect(DICTIONARY_CONFIG.stone.rows.length).toBeGreaterThanOrEqual(50);
    expect(DICTIONARY_CONFIG.idea.rows.length).toBeGreaterThanOrEqual(50);
  });

  it("花・石・色の名前（col1）に重複がない", () => {
    for (const key of ["flower", "stone", "color"] as const) {
      const names = DICTIONARY_CONFIG[key].rows.map((row) => row.col1);
      const uniqueNames = new Set(names);
      expect(uniqueNames.size).toBe(names.length);
    }
  });

  it("設定されている colorHex / colorHexes はすべて有効な #RRGGBB 形式である", () => {
    for (const key of categories) {
      for (const row of DICTIONARY_CONFIG[key].rows) {
        if (row.colorHex !== undefined) {
          expect(isValidHexColor(row.colorHex)).toBe(true);
        }
        if (row.colorHexes !== undefined) {
          for (const hex of row.colorHexes) {
            expect(isValidHexColor(hex)).toBe(true);
          }
        }
      }
    }
  });

  it("getColorFamilyByHex が主要な色を正しい系統へ分類する", () => {
    expect(getColorFamilyByHex("#c9171e")).toBe("赤");
    expect(getColorFamilyByHex("#1e50a2")).toBe("青");
    expect(getColorFamilyByHex("#2e8b57")).toBe("緑");
    expect(getColorFamilyByHex("#7058a3")).toBe("紫");
    expect(getColorFamilyByHex("#f5f5f5")).toBe("白・灰・黒");
  });

  it("findNearestColorInfoByHex が完全一致および近似色名を返す", () => {
    expect(findNearestColorInfoByHex("#b7282e")).toEqual({
      name: "茜色（あかねいろ）",
      isExact: true,
    });
    const nearest = findNearestColorInfoByHex("#7ec8e3");
    expect(nearest).not.toBeNull();
    expect(nearest?.isExact).toBe(false);
    expect(nearest?.name.length).toBeGreaterThan(0);
  });

  it("buildColorRangeStops と interpolateHexInRange が有効な #RRGGBB を返す", () => {
    const singleStops = buildColorRangeStops(["#804020"]);
    expect(singleStops).toHaveLength(3);
    expect(singleStops[1]).toBe("#804020");
    expect(isValidHexColor(interpolateHexInRange(["#804020"], 0))).toBe(true);
    expect(interpolateHexInRange(["#804020"], 0.5)).toBe("#804020");
    expect(isValidHexColor(interpolateHexInRange(["#ff0000", "#0000ff"], 0.5))).toBe(
      true
    );
  });
});
