/**
 * externalSearch.ts の外部検索・翻訳URL生成ヘルパーに関するユニットテスト。
 */
import { describe, expect, it } from "vitest";
import {
  buildBirthFlowerSearchUrl,
  buildConstellationDetailSearchUrl,
  buildFlowerPhotoSearchUrl,
  buildGoogleTranslateUrl,
  buildHanakomonSearchUrl,
  buildKeywordSearchUrl,
} from "@/lib/externalSearch";

describe("externalSearch", () => {
  it("月・日から誕生花検索URLを生成する", () => {
    expect(buildBirthFlowerSearchUrl("4", "1")).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("4月1日 誕生花 花言葉")}`
    );
    expect(buildBirthFlowerSearchUrl("", "")).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("誕生花 花言葉")}`
    );
  });

  it("月・日から花個紋検索URLを生成する", () => {
    expect(buildHanakomonSearchUrl("12", "24")).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("12月24日 花個紋")}`
    );
  });

  it("キーワード検索URLを生成し、空文字時はデフォルトクエリになる", () => {
    expect(buildKeywordSearchUrl(" ターコイズ ", " 宝石 ")).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("ターコイズ 宝石")}`
    );
    expect(buildKeywordSearchUrl("   ", "")).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("創作 モチーフ")}`
    );
  });

  it("花の写真検索URLでは括弧書きの色補足を除いて検索クエリを作る", () => {
    expect(buildFlowerPhotoSearchUrl("バラ（赤）")).toBe(
      `https://www.google.com/search?tbm=isch&q=${encodeURIComponent("バラ 花")}`
    );
  });

  it("星の詳細検索URLでは括弧書きを除き、星座以外は「星」を補って検索クエリを作る", () => {
    expect(buildConstellationDetailSearchUrl("おひつじ座（※12星座）")).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("おひつじ座")}`
    );
    expect(buildConstellationDetailSearchUrl("シリウス")).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("シリウス 星")}`
    );
  });

  it("Google翻訳URLを文字あり・空文字の両方で正しく組み立てる", () => {
    expect(buildGoogleTranslateUrl("星", "en")).toBe(
      `https://translate.google.com/?sl=ja&tl=en&text=${encodeURIComponent("星")}&op=translate`
    );
    expect(buildGoogleTranslateUrl("   ", "fr")).toBe(
      "https://translate.google.com/?sl=ja&tl=fr"
    );
  });
});
