/**
 * storage.ts のカラーコード判定・入力バリデーションに関するユニットテスト。
 */
import { describe, expect, it } from "vitest";
import {
  isValidHexColor,
  validateCharacterInput,
  validateWorldInput,
} from "@/lib/storage";
import {
  SETTING_LIMITS,
  type CharacterCardInput,
  type WorldCardInput,
} from "@/types/setting";

function createValidWorldInput(
  overrides: Partial<WorldCardInput> = {}
): WorldCardInput {
  return {
    name: "テスト世界",
    summary: "設定の概要",
    mainColors: ["#111111"],
    subColors: [],
    customFields: [],
    ...overrides,
  };
}

function createValidCharacterInput(
  overrides: Partial<CharacterCardInput> = {}
): CharacterCardInput {
  return {
    name: "テストキャラ",
    nameKana: "てすときゃら",
    worldId: null,
    birthday: "4月1日",
    age: "16歳",
    gender: "女性",
    motif: "星",
    motifItems: [],
    mainColors: ["#222222"],
    subColors: ["#888888"],
    customFields: [],
    ...overrides,
  };
}

describe("isValidHexColor", () => {
  it("有効な6桁16進カラーコードを受け入れる", () => {
    expect(isValidHexColor("#000000")).toBe(true);
    expect(isValidHexColor("#ffffff")).toBe(true);
    expect(isValidHexColor("#A1b2C3")).toBe(true);
  });

  it("不正な形式や空文字を拒否する", () => {
    expect(isValidHexColor("")).toBe(false);
    expect(isValidHexColor("111111")).toBe(false);
    expect(isValidHexColor("#111")).toBe(false);
    expect(isValidHexColor("#zzzzzz")).toBe(false);
    expect(isValidHexColor("#1234567")).toBe(false);
  });
});

describe("validateWorldInput", () => {
  it("正常な世界観入力では null を返す", () => {
    expect(validateWorldInput(createValidWorldInput())).toBeNull();
  });

  it("世界名が空または空白のみの場合はエラーを返す", () => {
    expect(validateWorldInput(createValidWorldInput({ name: "   " }))).toBe(
      "世界名を入力してください。"
    );
  });

  it("世界名・概要の文字数上限を超えるとエラーを返す", () => {
    expect(
      validateWorldInput(
        createValidWorldInput({ name: "あ".repeat(SETTING_LIMITS.NAME_MAX + 1) })
      )
    ).toContain(`${SETTING_LIMITS.NAME_MAX}文字以内`);

    expect(
      validateWorldInput(
        createValidWorldInput({
          summary: "あ".repeat(SETTING_LIMITS.SUMMARY_MAX + 1),
        })
      )
    ).toContain(`${SETTING_LIMITS.SUMMARY_MAX}文字以内`);
  });

  it("メイン・サブカラー数や形式が不正な場合にエラーを返す", () => {
    expect(
      validateWorldInput(createValidWorldInput({ mainColors: [] }))
    ).toContain("メインカラー");

    expect(
      validateWorldInput(
        createValidWorldInput({
          subColors: ["#111111", "#222222", "#333333"],
        })
      )
    ).toContain("サブカラー");

    expect(
      validateWorldInput(createValidWorldInput({ mainColors: ["invalid"] }))
    ).toBe("カラーコードの形式が正しくありません。");
  });
});

describe("validateCharacterInput", () => {
  it("正常なキャラクター入力では null を返す", () => {
    expect(validateCharacterInput(createValidCharacterInput())).toBeNull();
  });

  it("名前が空の場合はエラーを返す", () => {
    expect(
      validateCharacterInput(createValidCharacterInput({ name: "" }))
    ).toBe("名前を入力してください。");
  });

  it("文字数上限・カスタム項目上限を超えるとエラーを返す", () => {
    expect(
      validateCharacterInput(
        createValidCharacterInput({
          motif: "あ".repeat(SETTING_LIMITS.MOTIF_MAX + 1),
        })
      )
    ).toContain(`${SETTING_LIMITS.MOTIF_MAX}文字以内`);

    expect(
      validateCharacterInput(
        createValidCharacterInput({
          customFields: [
            {
              id: "f1",
              label: "あ".repeat(SETTING_LIMITS.FIELD_LABEL_MAX + 1),
              value: "内容",
            },
          ],
        })
      )
    ).toContain(`${SETTING_LIMITS.FIELD_LABEL_MAX}文字以内`);

    expect(
      validateCharacterInput(
        createValidCharacterInput({
          customFields: [
            {
              id: "f1",
              label: "メモ",
              value: "あ".repeat(SETTING_LIMITS.FIELD_VALUE_MAX + 1),
            },
          ],
        })
      )
    ).toContain(`${SETTING_LIMITS.FIELD_VALUE_MAX}文字以内`);
  });
});
