/**
 * アイデア辞書（多言語辞典）専用パネルコンポーネント。
 * 「一覧モード」と「単語で調べる」を切り替えられ、
 * 15言語（欧州・古典・中国・韓国・ハワイ・中東・東南アジア・ロシア）に対応しています。
 */
"use client";

import { useMemo, useState } from "react";
import {
  LANGUAGES,
  MULTILINGUAL_ENTRIES,
  type MultilingualEntry,
} from "@/data/multilingualData";
import { buildGoogleTranslateUrl } from "@/lib/externalSearch";

interface IdeaDictionaryPanelProps {
  onSelectMotif?: (text: string) => void;
  compact?: boolean;
}

type IdeaMode = "list" | "lookup";
type EntryFilter = "all" | "number" | "word";

const REGIONS = [
  "ヨーロッパ・古典",
  "東アジア・日本",
  "太平洋・中東・東南アジア",
] as const;

export default function IdeaDictionaryPanel({
  onSelectMotif,
  compact = false,
}: IdeaDictionaryPanelProps) {
  const [mode, setMode] = useState<IdeaMode>("list");

  // 一覧モード用
  const [entryFilter, setEntryFilter] = useState<EntryFilter>("all");
  const [selectedLangId, setSelectedLangId] = useState<string>("all");
  const [selectedEntryId, setSelectedEntryId] = useState<string>(
    MULTILINGUAL_ENTRIES[1]?.id ?? MULTILINGUAL_ENTRIES[0].id
  );
  const [listQuery, setListQuery] = useState<string>("");

  // 単語で調べるモード用
  const [lookupText, setLookupText] = useState<string>("");

  const filteredEntries = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    return MULTILINGUAL_ENTRIES.filter((entry) => {
      if (entryFilter !== "all" && entry.kind !== entryFilter) return false;
      if (!q) return true;
      if (entry.ja.toLowerCase().includes(q)) return true;
      if (entry.aliases.some((a) => a.toLowerCase().includes(q))) return true;
      return Object.values(entry.translations).some(
        (t) =>
          t.word.toLowerCase().includes(q) ||
          t.reading.toLowerCase().includes(q)
      );
    });
  }, [entryFilter, listQuery]);

  const activeEntry: MultilingualEntry =
    filteredEntries.find((e) => e.id === selectedEntryId) ??
    filteredEntries[0] ??
    MULTILINGUAL_ENTRIES[0];

  const matchedLookupEntry = useMemo(() => {
    const q = lookupText.trim().toLowerCase();
    if (!q) return null;
    return (
      MULTILINGUAL_ENTRIES.find(
        (entry) =>
          entry.ja.toLowerCase() === q ||
          entry.aliases.some((a) => a.toLowerCase() === q)
      ) ??
      MULTILINGUAL_ENTRIES.find(
        (entry) =>
          entry.ja.toLowerCase().includes(q) ||
          entry.aliases.some((a) => a.toLowerCase().includes(q))
      ) ??
      null
    );
  }, [lookupText]);

  const visibleLanguages = useMemo(() => {
    if (selectedLangId === "all") return LANGUAGES;
    return LANGUAGES.filter((l) => l.id === selectedLangId);
  }, [selectedLangId]);

  const handlePickText = (text: string) => {
    onSelectMotif?.(text);
  };

  return (
    <div className="space-y-4">
      {/* モード切り替えタブ */}
      <div className="inline-flex rounded-xl border border-border-subtle bg-surface-muted/70 p-1 text-xs">
        <button
          type="button"
          onClick={() => setMode("list")}
          className={`rounded-lg px-3.5 py-1.5 font-semibold transition ${
            mode === "list"
              ? "bg-surface text-foreground shadow-xs"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          一覧モード
        </button>
        <button
          type="button"
          onClick={() => setMode("lookup")}
          className={`rounded-lg px-3.5 py-1.5 font-semibold transition ${
            mode === "lookup"
              ? "bg-surface text-foreground shadow-xs"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          単語で調べる
        </button>
      </div>

      {mode === "list" ? (
        <div className="space-y-3">
          {/* 絞り込みバー */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: "all", label: "すべて" },
                  { key: "number", label: "数字" },
                  { key: "word", label: "基本単語" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setEntryFilter(tab.key)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    entryFilter === tab.key
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="言語で絞り込み"
              value={selectedLangId}
              onChange={(e) => setSelectedLangId(e.target.value)}
              className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs text-foreground outline-none"
            >
              <option value="all">すべての言語（15言語）</option>
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          {/* 検索 */}
          <div className="flex w-full items-center gap-2 rounded-full border border-border-subtle bg-surface px-3.5 py-1.5 shadow-xs sm:max-w-xs">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-foreground-muted"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={listQuery}
              onChange={(e) => setListQuery(e.target.value)}
              aria-label="検索"
              placeholder="検索"
              className="w-full bg-transparent text-sm text-foreground outline-none"
            />
          </div>

          {/* 単語選択チップ */}
          {filteredEntries.length === 0 ? (
            <p className="rounded-xl border border-border-subtle bg-surface p-6 text-center text-xs text-foreground-muted">
              該当する項目がありません
            </p>
          ) : selectedLangId === "all" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {filteredEntries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedEntryId(entry.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      activeEntry.id === entry.id
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border-subtle bg-surface text-foreground hover:bg-surface-muted"
                    }`}
                  >
                    {entry.ja}
                  </button>
                ))}
              </div>

              {/* 選択した単語の15言語比較表 */}
              <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle bg-surface-muted font-bold text-foreground">
                      <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                        言語
                      </th>
                      <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                        綴り・表記
                      </th>
                      <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                        読み
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {LANGUAGES.map((lang) => {
                      const t = activeEntry.translations[lang.id];
                      if (!t) return null;
                      return (
                        <tr
                          key={lang.id}
                          onClick={
                            onSelectMotif
                              ? () => handlePickText(`${t.word}（${t.reading}）`)
                              : undefined
                          }
                          className={`border-b border-border-subtle last:border-b-0 ${
                            onSelectMotif
                              ? "cursor-pointer transition hover:bg-surface-muted/70"
                              : "hover:bg-surface-muted/40"
                          }`}
                        >
                          <td
                            className={`border-r border-border-subtle font-medium text-foreground-muted ${
                              compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                            }`}
                          >
                            {lang.label}
                          </td>
                          <td
                            className={`border-r border-border-subtle font-semibold text-foreground ${
                              compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                            }`}
                          >
                            {t.word}
                          </td>
                          <td
                            className={`text-foreground ${
                              compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span>{t.reading}</span>
                              {onSelectMotif && (
                                <span className="shrink-0 rounded border border-border-subtle bg-surface-muted/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted">
                                  ＋追加
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* 特定言語を選んだ場合：その言語で全単語を比較 */
            <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border-subtle bg-surface-muted font-bold text-foreground">
                    <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                      日本語
                    </th>
                    <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                      {visibleLanguages[0]?.label}
                    </th>
                    <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                      読み
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry) => {
                    const t = entry.translations[selectedLangId];
                    if (!t) return null;
                    return (
                      <tr
                        key={entry.id}
                        onClick={
                          onSelectMotif
                            ? () => handlePickText(`${t.word}（${t.reading}）`)
                            : undefined
                        }
                        className={`border-b border-border-subtle last:border-b-0 ${
                          onSelectMotif
                            ? "cursor-pointer transition hover:bg-surface-muted/70"
                            : "hover:bg-surface-muted/40"
                        }`}
                      >
                        <td
                          className={`border-r border-border-subtle font-medium text-foreground-muted ${
                            compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                          }`}
                        >
                          {entry.ja}
                        </td>
                        <td
                          className={`border-r border-border-subtle font-semibold text-foreground ${
                            compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                          }`}
                        >
                          {t.word}
                        </td>
                        <td
                          className={`text-foreground ${
                            compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{t.reading}</span>
                            {onSelectMotif && (
                              <span className="shrink-0 rounded border border-border-subtle bg-surface-muted/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted">
                                ＋追加
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* 単語で調べるモード */
        <div className="space-y-4">
          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <label
              htmlFor="idea-lookup-input"
              className="mb-1.5 block text-xs font-semibold text-foreground-muted"
            >
              調べたい日本語や数字を入力
            </label>
            <input
              id="idea-lookup-input"
              type="text"
              autoComplete="off"
              data-lpignore="true"
              value={lookupText}
              onChange={(e) => setLookupText(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-background/60 px-3 py-2 text-sm text-foreground outline-none focus:border-foreground"
            />
          </div>

          {/* 内蔵辞書に一致した場合の即表示 */}
          {matchedLookupEntry && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-foreground">
                内蔵辞書の候補：{matchedLookupEntry.ja}
              </p>
              <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle bg-surface-muted font-bold text-foreground">
                      <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                        言語
                      </th>
                      <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                        綴り・表記
                      </th>
                      <th className={compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"}>
                        読み
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {LANGUAGES.map((lang) => {
                      const t = matchedLookupEntry.translations[lang.id];
                      if (!t) return null;
                      return (
                        <tr
                          key={lang.id}
                          onClick={
                            onSelectMotif
                              ? () => handlePickText(`${t.word}（${t.reading}）`)
                              : undefined
                          }
                          className={`border-b border-border-subtle last:border-b-0 ${
                            onSelectMotif
                              ? "cursor-pointer transition hover:bg-surface-muted/70"
                              : "hover:bg-surface-muted/40"
                          }`}
                        >
                          <td
                            className={`border-r border-border-subtle font-medium text-foreground-muted ${
                              compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                            }`}
                          >
                            {lang.label}
                          </td>
                          <td
                            className={`border-r border-border-subtle font-semibold text-foreground ${
                              compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                            }`}
                          >
                            {t.word}
                          </td>
                          <td
                            className={`text-foreground ${
                              compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-5"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span>{t.reading}</span>
                              {onSelectMotif && (
                                <span className="shrink-0 rounded border border-border-subtle bg-surface-muted/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted">
                                  ＋追加
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 外部（Google翻訳）ワンタップリンク */}
          <div className="space-y-3 rounded-xl border border-border-subtle bg-surface p-4">
            <p className="text-xs font-semibold text-foreground-muted">
              {lookupText.trim()
                ? `「${lookupText.trim()}」を各言語で翻訳する（Google翻訳）`
                : "言語を選んでGoogle翻訳を開く"}
            </p>
            <div className="space-y-3">
              {REGIONS.map((region) => {
                const langs = LANGUAGES.filter(
                  (l) => l.region === region && l.id !== "ja_old"
                );
                return (
                  <div key={region}>
                    <p className="mb-1.5 text-[11px] font-semibold text-foreground-muted">
                      {region}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {langs.map((lang) => (
                        <a
                          key={lang.id}
                          href={buildGoogleTranslateUrl(
                            lookupText,
                            lang.translateCode
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface-muted/60 px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-muted"
                        >
                          <span>{lang.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
