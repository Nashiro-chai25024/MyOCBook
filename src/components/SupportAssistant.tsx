/**
 * AIを使わない創作発想サポートコンポーネント。
 * 「どの要素から決めてみたいですか？」の選択から、ランダムお題・色・石/星・質問回答を支援し、
 * 選んだ結果を編集フォームへそのまま引き継ぎます。
 */
"use client";

import { useState } from "react";
import { DICTIONARY_CONFIG, type DictionaryRow } from "@/data/dictionaries";
import {
  CHARACTER_PROMPTS,
  WORLD_PROMPTS,
  generateRandomSeedBundle,
  type PromptTemplate,
  type RandomSeedBundle,
} from "@/data/supportPrompts";
import { SETTING_LIMITS } from "@/types/setting";

export type SupportMode = "menu" | "random" | "color" | "birth" | "prompt";

export interface SupportResult {
  mainColor?: string;
  birthday?: string;
  motif?: string;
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

  // 色から決める用
  const [selectedColor, setSelectedColor] = useState<DictionaryRow>(
    () =>
      DICTIONARY_CONFIG.color.rows[
        Math.floor(Math.random() * DICTIONARY_CONFIG.color.rows.length)
      ]
  );

  // 誕生石・星座から決める用
  const [birthTab, setBirthTab] = useState<"stone" | "constellation">("stone");
  const [selectedStone, setSelectedStone] = useState<DictionaryRow>(
    () =>
      DICTIONARY_CONFIG.stone.rows[
        Math.floor(Math.random() * DICTIONARY_CONFIG.stone.rows.length)
      ]
  );
  const [selectedStar, setSelectedStar] = useState<DictionaryRow>(
    () =>
      DICTIONARY_CONFIG.constellation.rows[
        Math.floor(Math.random() * 12)
      ]
  );

  // 質問に答える用
  const prompts =
    targetType === "character" ? CHARACTER_PROMPTS : WORLD_PROMPTS;
  const [promptIndex, setPromptIndex] = useState<number>(0);
  const [answerText, setAnswerText] = useState<string>("");
  const currentPrompt: PromptTemplate = prompts[promptIndex] ?? prompts[0];

  const handleRandomColor = () => {
    const rows = DICTIONARY_CONFIG.color.rows;
    setSelectedColor(rows[Math.floor(Math.random() * rows.length)]);
  };

  const handleRandomStone = () => {
    const rows = DICTIONARY_CONFIG.stone.rows;
    setSelectedStone(rows[Math.floor(Math.random() * rows.length)]);
  };

  const handleRandomStar = () => {
    const rows = DICTIONARY_CONFIG.constellation.rows.slice(0, 12);
    setSelectedStar(rows[Math.floor(Math.random() * rows.length)]);
  };

  const handleNextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % prompts.length);
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
        <div>
          <h2 className="text-base font-bold text-foreground">
            {mode === "menu"
              ? "どの要素から決めてみたいですか？"
              : mode === "random"
              ? "ランダムお題"
              : mode === "color"
              ? "色から発想する"
              : mode === "birth"
              ? "誕生石・星座から発想する"
              : "質問に答えてみる"}
          </h2>
        </div>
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
                setBundle(generateRandomSeedBundle(targetType));
                setMode("random");
              }}
              className="rounded-xl border border-border-subtle bg-background/50 p-4 text-left transition hover:border-foreground/50 hover:bg-surface-muted/60"
            >
              <p className="mb-1 text-sm font-bold text-foreground">
                ランダム組み合わせお題
              </p>
              <p className="text-xs text-foreground-muted">
                色・モチーフ・質問を1セットにして提案します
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
                和名・英名カラーのイメージから雰囲気を広げます
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("birth")}
              className="rounded-xl border border-border-subtle bg-background/50 p-4 text-left transition hover:border-foreground/50 hover:bg-surface-muted/60"
            >
              <p className="mb-1 text-sm font-bold text-foreground">
                誕生石・星座から決める
              </p>
              <p className="text-xs text-foreground-muted">
                石言葉や星座のキーワードから設定を考えます
              </p>
            </button>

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
      {mode === "random" && (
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

      {/* 2. 色から決める */}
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

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleRandomColor}
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              別の色を引く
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

      {/* 3. 誕生石・星座から決める */}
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
          ) : (
            <div className="rounded-xl border border-border-subtle bg-background/50 p-4">
              <p className="text-sm font-bold text-foreground">
                {selectedStar.col1}（{selectedStar.col2}）
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                {selectedStar.col3}
              </p>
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
              別の候補を引く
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
                    birthTab === "stone" ? chosen.col2.match(/^(\d+)月$/) : null;
                  onApply({
                    motif: chosen.col1,
                    birthday: monthMatch ? `${monthMatch[1]}月` : undefined,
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

      {/* 4. 質問に答えてみる */}
      {mode === "prompt" && (
        <div className="space-y-4">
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
              別の質問にする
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
