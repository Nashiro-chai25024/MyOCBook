/**
 * AIを使わない創作発想サポートコンポーネント。
 * 「どの要素から決めてみたいですか？」の選択から、ランダムお題・色・石/星・質問回答を支援し、
 * ランダム提案だけでなく一覧からの自由選択にも対応しています。
 */
"use client";

import { useMemo, useState } from "react";
import { DICTIONARY_CONFIG, type DictionaryRow } from "@/data/dictionaries";
import {
  CHARACTER_PROMPTS,
  WORLD_ATMOSPHERE_OPTIONS,
  WORLD_PROMPTS,
  WORLD_RULE_OPTIONS,
  WORLD_STAGE_OPTIONS,
  generateRandomSeedBundle,
  generateWorldSeedBundle,
  type PromptTemplate,
  type RandomSeedBundle,
  type WorldSeedBundle,
} from "@/data/supportPrompts";
import { SETTING_LIMITS } from "@/types/setting";

export type SupportMode =
  | "menu"
  | "random"
  | "color"
  | "birth"
  | "world_elements"
  | "prompt";

export interface SupportResult {
  mainColor?: string;
  colorTarget?: { group: "main" | "sub"; index: number };
  birthday?: string;
  summary?: string;
  motif?: string;
  motifColorHexes?: string[];
  customField?: { label: string; value: string };
}

interface SupportAssistantProps {
  targetType: "character" | "world";
  /** 結果確定時のコールバック */
  onApply: (result: SupportResult) => void;
  /** 何も反映せず編集へ進む／閉じるコールバック */
  onSkip: () => void;
  /** 編集途中からの呼び出しかどうか */
  isInlineEdit?: boolean;
}

export default function SupportAssistant({
  targetType,
  onApply,
  onSkip,
  isInlineEdit = false,
}: SupportAssistantProps) {
  const [mode, setMode] = useState<SupportMode>("menu");
  const [bundle, setBundle] = useState<RandomSeedBundle>(() =>
    generateRandomSeedBundle(targetType)
  );
  const [worldBundle, setWorldBundle] = useState<WorldSeedBundle>(() =>
    generateWorldSeedBundle()
  );
  const [selectedStage, setSelectedStage] = useState<string>(
    WORLD_STAGE_OPTIONS[0]
  );
  const [selectedAtmosphere, setSelectedAtmosphere] = useState<string>(
    WORLD_ATMOSPHERE_OPTIONS[0]
  );
  const [selectedRule, setSelectedRule] = useState<string>(
    WORLD_RULE_OPTIONS[0]
  );

  // 色から決める用
  const [colorGroup, setColorGroup] = useState<string>("all");
  const [selectedColor, setSelectedColor] = useState<DictionaryRow>(
    () => DICTIONARY_CONFIG.color.rows[0]
  );

  const colorFilters = DICTIONARY_CONFIG.color.filters ?? [];
  const filteredColors = useMemo(() => {
    if (colorGroup === "all") return DICTIONARY_CONFIG.color.rows;
    return DICTIONARY_CONFIG.color.rows.filter(
      (row) => row.group === colorGroup
    );
  }, [colorGroup]);

  // 誕生石・星座から決める用
  const [birthTab, setBirthTab] = useState<"stone" | "constellation">("stone");
  const [includeStoneColor, setIncludeStoneColor] = useState<boolean>(true);
  const [stoneColorTarget, setStoneColorTarget] = useState<{
    group: "main" | "sub";
    index: number;
  }>({ group: "main", index: 0 });
  const [selectedStone, setSelectedStone] = useState<DictionaryRow>(
    () => DICTIONARY_CONFIG.stone.rows[0]
  );
  const zodiacRows = useMemo(
    () => DICTIONARY_CONFIG.constellation.rows.slice(0, 12),
    []
  );
  const [selectedStar, setSelectedStar] = useState<DictionaryRow>(
    () => DICTIONARY_CONFIG.constellation.rows[0]
  );

  // 質問に答える用
  const prompts =
    targetType === "character" ? CHARACTER_PROMPTS : WORLD_PROMPTS;
  const [promptIndex, setPromptIndex] = useState<number>(0);
  const [answerText, setAnswerText] = useState<string>("");
  const currentPrompt: PromptTemplate = prompts[promptIndex] ?? prompts[0];

  const handleRandomColor = () => {
    const rows = filteredColors.length
      ? filteredColors
      : DICTIONARY_CONFIG.color.rows;
    setSelectedColor(rows[Math.floor(Math.random() * rows.length)]);
  };

  const handleRandomStone = () => {
    const rows = DICTIONARY_CONFIG.stone.rows;
    setSelectedStone(rows[Math.floor(Math.random() * rows.length)]);
  };

  const handleRandomStar = () => {
    setSelectedStar(zodiacRows[Math.floor(Math.random() * zodiacRows.length)]);
  };

  const handleNextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % prompts.length);
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
        <h2 className="text-base font-bold text-foreground">
          {mode === "menu"
            ? "どの要素から決めてみたいですか？"
            : mode === "random"
            ? targetType === "world"
              ? "ランダム世界観お題"
              : "ランダムお題"
            : mode === "color"
            ? "色から発想する"
            : mode === "world_elements"
            ? "舞台・雰囲気・ルールから発想する"
            : mode === "birth"
            ? "誕生石・星座から発想する"
            : "質問に答えてみる"}
        </h2>
        {mode !== "menu" && (
          <button
            type="button"
            onClick={() => setMode("menu")}
            className="rounded-lg border border-border-subtle px-2.5 py-1 text-xs text-foreground-muted transition hover:bg-surface-muted hover:text-foreground"
          >
            選び直す
          </button>
        )}
      </div>

      {/* メニュー選択 */}
      {mode === "menu" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                if (targetType === "world") {
                  setWorldBundle(generateWorldSeedBundle());
                } else {
                  setBundle(generateRandomSeedBundle(targetType));
                }
                setMode("random");
              }}
              className="rounded-xl border border-border-subtle bg-background/50 p-4 text-left transition hover:border-foreground/50 hover:bg-surface-muted/60"
            >
              <p className="mb-1 text-sm font-bold text-foreground">
                {targetType === "world"
                  ? "ランダム世界観お題"
                  : "ランダム組み合わせお題"}
              </p>
              <p className="text-xs text-foreground-muted">
                {targetType === "world"
                  ? "舞台・雰囲気・ルール・色・質問を1セットにして提案します"
                  : "色・モチーフ・質問を1セットにして提案します"}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("color")}
              className="rounded-xl border border-border-subtle bg-background/50 p-4 text-left transition hover:border-foreground/50 hover:bg-surface-muted/60"
            >
              <p className="mb-1 text-sm font-bold text-foreground">
                色から決める
              </p>
              <p className="text-xs text-foreground-muted">
                和名・英名カラーを一覧やランダムから選べます
              </p>
            </button>

            {targetType === "world" ? (
              <button
                type="button"
                onClick={() => setMode("world_elements")}
                className="rounded-xl border border-border-subtle bg-background/50 p-4 text-left transition hover:border-foreground/50 hover:bg-surface-muted/60"
              >
                <p className="mb-1 text-sm font-bold text-foreground">
                  舞台・雰囲気・ルールから決める
                </p>
                <p className="text-xs text-foreground-muted">
                  時代や舞台・気候・世界のルールを選んで組み合わせます
                </p>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode("birth")}
                className="rounded-xl border border-border-subtle bg-background/50 p-4 text-left transition hover:border-foreground/50 hover:bg-surface-muted/60"
              >
                <p className="mb-1 text-sm font-bold text-foreground">
                  誕生石・星座から決める
                </p>
                <p className="text-xs text-foreground-muted">
                  石言葉や12星座を一覧やランダムから選べます
                </p>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMode("prompt")}
              className="rounded-xl border border-border-subtle bg-background/50 p-4 text-left transition hover:border-foreground/50 hover:bg-surface-muted/60"
            >
              <p className="mb-1 text-sm font-bold text-foreground">
                質問に答えてみる
              </p>
              <p className="text-xs text-foreground-muted">
                短い問いかけに答えてそのまま設定項目にします
              </p>
            </button>
          </div>

          <div className="flex justify-end border-t border-border-subtle pt-3">
            <button
              type="button"
              onClick={onSkip}
              className="text-xs text-foreground-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              {isInlineEdit ? "閉じる" : "サポートを使わず編集へ進む"}
            </button>
          </div>
        </div>
      )}

      {/* 1. ランダムお題 */}
      {mode === "random" && targetType === "world" && (
        <div className="space-y-4">
          <div className="space-y-3 rounded-xl border border-border-subtle bg-background/50 p-4">
            <div className="flex items-center gap-3">
              <span
                className="h-10 w-10 shrink-0 rounded-lg border border-black/15 shadow-xs"
                style={{
                  backgroundColor: worldBundle.color.colorHex ?? "#888888",
                }}
              />
              <div>
                <p className="text-[11px] font-semibold text-foreground-muted">
                  テーマカラー
                </p>
                <p className="text-sm font-bold text-foreground">
                  {worldBundle.color.col1}（{worldBundle.color.col3}）
                </p>
              </div>
            </div>

            <div className="grid gap-2.5 border-t border-border-subtle/70 pt-3 sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold text-foreground-muted">
                  舞台・時代
                </p>
                <p className="text-sm font-bold text-foreground">
                  {worldBundle.stage}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-foreground-muted">
                  雰囲気・気候
                </p>
                <p className="text-sm font-bold text-foreground">
                  {worldBundle.atmosphere}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-foreground-muted">
                  世界の軸・ルール
                </p>
                <p className="text-sm font-bold text-foreground">
                  {worldBundle.rule}
                </p>
              </div>
            </div>

            <div className="border-t border-border-subtle/70 pt-3">
              <p className="text-[11px] font-semibold text-foreground-muted">
                問いかけ（{worldBundle.prompt.label}）
              </p>
              <p className="text-sm text-foreground">
                {worldBundle.prompt.question}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="support-world-random-answer"
              className="mb-1 block text-xs font-semibold text-foreground-muted"
            >
              問いかけへのメモ（任意）
            </label>
            <textarea
              id="support-world-random-answer"
              rows={2}
              maxLength={SETTING_LIMITS.FIELD_VALUE_MAX}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-background/60 p-2.5 text-sm text-foreground outline-none focus:border-foreground"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setWorldBundle(generateWorldSeedBundle())}
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              別の組み合わせを引く
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg border border-border-subtle px-4 py-2 text-xs text-foreground-muted hover:bg-surface-muted"
              >
                {isInlineEdit ? "キャンセル" : "スキップ"}
              </button>
              <button
                type="button"
                onClick={() =>
                  onApply({
                    mainColor: worldBundle.color.colorHex,
                    summary: `${worldBundle.stage} / ${worldBundle.atmosphere} / ${worldBundle.rule}`,
                    customField: answerText.trim()
                      ? {
                          label: worldBundle.prompt.label,
                          value: answerText.trim(),
                        }
                      : undefined,
                  })
                }
                className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
              >
                {isInlineEdit ? "設定へ反映する" : "この内容で編集へ進む"}
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === "random" && targetType === "character" && (
        <div className="space-y-4">
          <div className="space-y-3 rounded-xl border border-border-subtle bg-background/50 p-4">
            <div className="flex items-center gap-3">
              <span
                className="h-8 w-8 shrink-0 rounded-lg border border-black/15 shadow-xs"
                style={{ backgroundColor: bundle.color.colorHex ?? "#888888" }}
              />
              <div>
                <p className="text-[11px] font-semibold text-foreground-muted">
                  テーマカラー
                </p>
                <p className="text-sm font-bold text-foreground">
                  {bundle.color.col1}（{bundle.color.col3}）
                </p>
              </div>
            </div>

            <div className="border-t border-border-subtle/70 pt-3">
              <p className="text-[11px] font-semibold text-foreground-muted">
                モチーフ（{bundle.motifCategoryLabel}）
              </p>
              <p className="text-sm font-bold text-foreground">
                {bundle.motif.col1}
              </p>
              <p className="text-xs text-foreground-muted">
                {bundle.motif.col3}
              </p>
            </div>

            <div className="border-t border-border-subtle/70 pt-3">
              <p className="text-[11px] font-semibold text-foreground-muted">
                問いかけ（{bundle.prompt.label}）
              </p>
              <p className="text-sm text-foreground">{bundle.prompt.question}</p>
            </div>
          </div>

          <div>
            <label
              htmlFor="support-random-answer"
              className="mb-1 block text-xs font-semibold text-foreground-muted"
            >
              問いかけへのメモ（任意）
            </label>
            <textarea
              id="support-random-answer"
              rows={2}
              maxLength={SETTING_LIMITS.FIELD_VALUE_MAX}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-background/60 p-2.5 text-sm text-foreground outline-none focus:border-foreground"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBundle(generateRandomSeedBundle(targetType))}
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              別の組み合わせを引く
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg border border-border-subtle px-4 py-2 text-xs text-foreground-muted hover:bg-surface-muted"
              >
                {isInlineEdit ? "キャンセル" : "スキップ"}
              </button>
              <button
                type="button"
                onClick={() =>
                  onApply({
                    mainColor: bundle.color.colorHex,
                    motif: bundle.motif.col1,
                    motifColorHexes:
                      bundle.motif.colorHexes ??
                      (bundle.motif.colorHex
                        ? [bundle.motif.colorHex]
                        : undefined),
                    customField: answerText.trim()
                      ? { label: bundle.prompt.label, value: answerText.trim() }
                      : undefined,
                  })
                }
                className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
              >
                {isInlineEdit ? "設定へ反映する" : "この内容で編集へ進む"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. 色から決める（一覧選択 ＋ ランダム） */}
      {mode === "color" && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-xl border border-border-subtle bg-background/50 p-4">
            <span
              className="h-14 w-14 shrink-0 rounded-xl border border-black/15 shadow-xs"
              style={{ backgroundColor: selectedColor.colorHex ?? "#888888" }}
            />
            <div>
              <p className="text-base font-bold text-foreground">
                {selectedColor.col1}
              </p>
              <p className="font-mono text-xs uppercase text-foreground-muted">
                {selectedColor.col2}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                {selectedColor.col3}
              </p>
            </div>
          </div>

          {/* 系統フィルタ */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setColorGroup("all")}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  colorGroup === "all"
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
                }`}
              >
                すべて
              </button>
              {colorFilters.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setColorGroup(group)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    colorGroup === group
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>

            {/* 一覧から選択 */}
            <div className="max-h-48 overflow-y-auto rounded-xl border border-border-subtle bg-background/40 p-2">
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {filteredColors.map((row) => {
                  const isSelected = row.col1 === selectedColor.col1;
                  return (
                    <button
                      key={row.col1}
                      type="button"
                      onClick={() => setSelectedColor(row)}
                      className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                        isSelected
                          ? "border-accent bg-surface-muted font-semibold text-foreground"
                          : "border-transparent hover:bg-surface-muted/60"
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: row.colorHex ?? "#888888" }}
                      />
                      <span className="truncate text-foreground">{row.col1}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleRandomColor}
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              ランダムで引く
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg border border-border-subtle px-4 py-2 text-xs text-foreground-muted hover:bg-surface-muted"
              >
                {isInlineEdit ? "キャンセル" : "スキップ"}
              </button>
              <button
                type="button"
                onClick={() =>
                  onApply({
                    mainColor: selectedColor.colorHex,
                  })
                }
                className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
              >
                {isInlineEdit ? "メインカラーに反映" : "この色で編集へ進む"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. 誕生石・星座から決める（一覧選択 ＋ ランダム） */}
      {mode === "birth" && (
        <div className="space-y-4">
          <div className="inline-flex rounded-lg border border-border-subtle bg-surface-muted/60 p-1 text-xs">
            <button
              type="button"
              onClick={() => setBirthTab("stone")}
              className={`rounded-md px-3 py-1 font-semibold transition ${
                birthTab === "stone"
                  ? "bg-surface text-foreground shadow-xs"
                  : "text-foreground-muted"
              }`}
            >
              誕生石
            </button>
            <button
              type="button"
              onClick={() => setBirthTab("constellation")}
              className={`rounded-md px-3 py-1 font-semibold transition ${
                birthTab === "constellation"
                  ? "bg-surface text-foreground shadow-xs"
                  : "text-foreground-muted"
              }`}
            >
              12星座
            </button>
          </div>

          {birthTab === "stone" ? (
            <>
              <div className="rounded-xl border border-border-subtle bg-background/50 p-4">
                <div className="flex items-center gap-3">
                  {selectedStone.colorHex && (
                    <span
                      className="h-8 w-8 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: selectedStone.colorHex }}
                    />
                  )}
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {selectedStone.col1}（{selectedStone.col2}）
                    </p>
                    <p className="text-xs text-foreground-muted">
                      {selectedStone.col3}
                    </p>
                  </div>
                </div>
              </div>

              <div className="max-h-48 overflow-y-auto rounded-xl border border-border-subtle bg-background/40 p-2">
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {DICTIONARY_CONFIG.stone.rows.map((row) => {
                    const isSelected = row.col1 === selectedStone.col1;
                    return (
                      <button
                        key={row.col1}
                        type="button"
                        onClick={() => setSelectedStone(row)}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                          isSelected
                            ? "border-accent bg-surface-muted font-semibold text-foreground"
                            : "border-transparent hover:bg-surface-muted/60"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {row.colorHex && (
                            <span
                              className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                              style={{ backgroundColor: row.colorHex }}
                            />
                          )}
                          <span className="truncate text-foreground">
                            {row.col1}
                          </span>
                        </span>
                        <span className="shrink-0 text-[11px] text-foreground-muted">
                          {row.col2}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-border-subtle bg-background/50 p-4">
                <p className="text-sm font-bold text-foreground">
                  {selectedStar.col1}（{selectedStar.col2}）
                </p>
                <p className="mt-1 text-xs text-foreground-muted">
                  {selectedStar.col3}
                </p>
              </div>

              <div className="max-h-48 overflow-y-auto rounded-xl border border-border-subtle bg-background/40 p-2">
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {zodiacRows.map((row) => {
                    const isSelected = row.col1 === selectedStar.col1;
                    return (
                      <button
                        key={row.col1}
                        type="button"
                        onClick={() => setSelectedStar(row)}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                          isSelected
                            ? "border-accent bg-surface-muted font-semibold text-foreground"
                            : "border-transparent hover:bg-surface-muted/60"
                        }`}
                      >
                        <span className="truncate text-foreground">
                          {row.col1}
                        </span>
                        <span className="shrink-0 text-[11px] text-foreground-muted">
                          {row.col2.replace("黄道12星座 ", "")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {birthTab === "stone" && selectedStone.colorHex && (
            <div className="space-y-2 rounded-lg border border-border-subtle bg-background/40 px-3 py-2 text-xs text-foreground">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={includeStoneColor}
                  onChange={(e) => setIncludeStoneColor(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: selectedStone.colorHex }}
                />
                <span>この石の色も設定する</span>
              </label>
              {includeStoneColor && (
                <div className="flex flex-wrap items-center gap-1.5 pl-6">
                  {(
                    [
                      { group: "main", index: 0, label: "メイン1" },
                      { group: "main", index: 1, label: "メイン2" },
                      { group: "sub", index: 0, label: "サブ1" },
                      { group: "sub", index: 1, label: "サブ2" },
                    ] as const
                  ).map((slot) => {
                    const isSelected =
                      stoneColorTarget.group === slot.group &&
                      stoneColorTarget.index === slot.index;
                    return (
                      <button
                        key={slot.label}
                        type="button"
                        onClick={() =>
                          setStoneColorTarget({
                            group: slot.group,
                            index: slot.index,
                          })
                        }
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          isSelected
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={
                birthTab === "stone" ? handleRandomStone : handleRandomStar
              }
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              ランダムで引く
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg border border-border-subtle px-4 py-2 text-xs text-foreground-muted hover:bg-surface-muted"
              >
                {isInlineEdit ? "キャンセル" : "スキップ"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen =
                    birthTab === "stone" ? selectedStone : selectedStar;
                  const monthMatch =
                    birthTab === "stone"
                      ? chosen.col2.match(/^(\d+)月$/)
                      : null;
                  onApply({
                    motif: chosen.col1,
                    motifColorHexes: chosen.colorHex
                      ? [chosen.colorHex]
                      : undefined,
                    birthday: monthMatch ? `${monthMatch[1]}月` : undefined,
                    mainColor:
                      birthTab === "stone" && includeStoneColor
                        ? selectedStone.colorHex
                        : undefined,
                    colorTarget:
                      birthTab === "stone" && includeStoneColor
                        ? stoneColorTarget
                        : undefined,
                  });
                }}
                className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
              >
                {isInlineEdit ? "モチーフに反映" : "この内容で編集へ進む"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3b. 世界観用：舞台・雰囲気・ルールから決める */}
      {mode === "world_elements" && (
        <div className="space-y-4">
          {(
            [
              {
                title: "舞台・時代",
                options: WORLD_STAGE_OPTIONS,
                selected: selectedStage,
                onSelect: setSelectedStage,
              },
              {
                title: "雰囲気・気候",
                options: WORLD_ATMOSPHERE_OPTIONS,
                selected: selectedAtmosphere,
                onSelect: setSelectedAtmosphere,
              },
              {
                title: "世界の軸・ルール",
                options: WORLD_RULE_OPTIONS,
                selected: selectedRule,
                onSelect: setSelectedRule,
              },
            ] as const
          ).map((section) => (
            <div key={section.title} className="space-y-1.5">
              <p className="text-xs font-semibold text-foreground-muted">
                {section.title}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {section.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => section.onSelect(opt)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      section.selected === opt
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-border-subtle bg-background/50 p-3.5 text-xs text-foreground">
            <span className="text-[11px] font-semibold text-foreground-muted">
              選択中の組み合わせ：
            </span>
            <p className="mt-1 font-semibold">
              {selectedStage} / {selectedAtmosphere} / {selectedRule}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const picked = generateWorldSeedBundle();
                setSelectedStage(picked.stage);
                setSelectedAtmosphere(picked.atmosphere);
                setSelectedRule(picked.rule);
              }}
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              ランダムで選ぶ
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg border border-border-subtle px-4 py-2 text-xs text-foreground-muted hover:bg-surface-muted"
              >
                {isInlineEdit ? "キャンセル" : "スキップ"}
              </button>
              <button
                type="button"
                onClick={() =>
                  onApply({
                    summary: `${selectedStage} / ${selectedAtmosphere} / ${selectedRule}`,
                  })
                }
                className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
              >
                {isInlineEdit ? "概要へ反映" : "この内容で編集へ進む"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. 質問に答えてみる（質問選択チップ ＋ ランダム切替） */}
      {mode === "prompt" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {prompts.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setPromptIndex(idx)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  idx === promptIndex
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-border-subtle bg-background/50 p-4">
            <p className="mb-1 text-xs font-semibold text-foreground-muted">
              項目：{currentPrompt.label}
            </p>
            <p className="text-sm font-medium text-foreground">
              {currentPrompt.question}
            </p>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="support-prompt-answer"
                className="text-xs font-semibold text-foreground-muted"
              >
                メモ
              </label>
              <span className="text-[11px] text-foreground-muted">
                {answerText.length} / {SETTING_LIMITS.FIELD_VALUE_MAX}
              </span>
            </div>
            <textarea
              id="support-prompt-answer"
              rows={3}
              maxLength={SETTING_LIMITS.FIELD_VALUE_MAX}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-background/60 p-3 text-sm text-foreground outline-none focus:border-foreground"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleNextPrompt}
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              次の質問にする
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg border border-border-subtle px-4 py-2 text-xs text-foreground-muted hover:bg-surface-muted"
              >
                {isInlineEdit ? "キャンセル" : "スキップ"}
              </button>
              <button
                type="button"
                onClick={() =>
                  onApply({
                    customField: answerText.trim()
                      ? {
                          label: currentPrompt.label,
                          value: answerText.trim(),
                        }
                      : undefined,
                  })
                }
                className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
              >
                {isInlineEdit ? "設定項目に追加" : "この内容で編集へ進む"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
