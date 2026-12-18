/**
 * 辞書表示・検索・絞り込み用の共通パネルコンポーネント。
 * 単独の辞書ページ（/dictionary/[category]）と、キャラ編集中の2分割パネルの両方で利用します。
 */
"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import IdeaDictionaryPanel from "@/components/IdeaDictionaryPanel";
import {
  COLOR_FAMILY_FILTERS,
  DICTIONARY_CONFIG,
  buildColorRangeStops,
  findNearestColorInfoByHex,
  getColorFamilyByHex,
  interpolateHexInRange,
  type CategoryKey,
  type DictionaryRow,
} from "@/data/dictionaries";
import {
  buildBirthFlowerSearchUrl,
  buildConstellationDetailSearchUrl,
  buildFlowerPhotoSearchUrl,
  buildHanakomonSearchUrl,
  buildKeywordSearchUrl,
} from "@/lib/externalSearch";
import {
  getServerCharactersSnapshot,
  loadCharacters,
  subscribeData,
} from "@/lib/storage";
import {
  getServerUserSettingsSnapshot,
  loadUserSettings,
  subscribeUserSettings,
} from "@/lib/userSettings";
import type { CharacterCard } from "@/types/setting";

interface DictionaryPanelProps {
  /** 初期表示または固定表示するカテゴリ */
  category: CategoryKey;
  /** 2分割パネル内でカテゴリタブ切り替えを許可するか */
  allowCategorySwitch?: boolean;
  /** カテゴリ変更時コールバック */
  onCategoryChange?: (next: CategoryKey) => void;
  /** 色選択時にカラーコードを返すコールバック（編集中連携用） */
  onSelectColor?: (hex: string, colorName: string) => void;
  /** モチーフテキストを返すコールバック（編集中連携用） */
  onSelectMotif?: (
    text: string,
    category: CategoryKey,
    colorHexes?: string[]
  ) => void;
  /** 2分割パネル向けのコンパクト表示 */
  compact?: boolean;
}

const CATEGORY_TABS: { key: CategoryKey; label: string }[] = [
  { key: "flower", label: "花" },
  { key: "stone", label: "石" },
  { key: "constellation", label: "星" },
  { key: "color", label: "色" },
  { key: "idea", label: "アイデア" },
];

/**
 * 辞書行のモチーフ・色を使用しているキャラクター一覧を返します。
 */
function findUsingCharacters(
  category: CategoryKey,
  row: DictionaryRow,
  characters: CharacterCard[]
): CharacterCard[] {
  if (category === "color") {
    const hex = row.colorHex?.toLowerCase();
    if (!hex) return [];
    return characters.filter((char) =>
      [...char.mainColors, ...char.subColors].some(
        (c) => c.toLowerCase() === hex
      )
    );
  }
  const baseName = row.col1.replace(/（.*?）/g, "").trim();
  const target =
    category === "idea" ? row.col1.trim() : baseName || row.col1.trim();
  if (target.length < 2) return [];
  return characters.filter((char) => {
    const textPool = [
      char.motif,
      ...(char.motifItems ?? []).map((m) => m.name),
      ...char.customFields.map((f) => `${f.label} ${f.value}`),
    ]
      .join(" ")
      .toLowerCase();
    return textPool.includes(target.toLowerCase());
  });
}

export default function DictionaryPanel({
  category,
  allowCategorySwitch = false,
  onCategoryChange,
  onSelectColor,
  onSelectMotif,
  compact = false,
}: DictionaryPanelProps) {
  const characters = useSyncExternalStore(
    subscribeData,
    loadCharacters,
    getServerCharactersSnapshot
  );
  const userSettings = useSyncExternalStore(
    subscribeUserSettings,
    loadUserSettings,
    getServerUserSettingsSnapshot
  );
  const useCardOnNarrow = userSettings.mobileDictionaryLayout === "card";
  const [query, setQuery] = useState<string>("");
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [selectedColorFamily, setSelectedColorFamily] = useState<string>("all");
  const [inspectedSwatch, setInspectedSwatch] = useState<{
    itemName: string;
    hexes: string[];
    ratio: number;
  } | null>(null);
  const [searchMonth, setSearchMonth] = useState<string>("");
  const [searchDay, setSearchDay] = useState<string>("");

  const config = DICTIONARY_CONFIG[category];
  const filters = config.filters ?? [];

  const handleCategorySelect = (next: CategoryKey) => {
    setSelectedGroup("all");
    setSelectedColorFamily("all");
    setInspectedSwatch(null);
    setQuery("");
    onCategoryChange?.(next);
  };

  const handleSwatchClick = (
    e: React.MouseEvent,
    hexes: string[],
    itemName: string
  ) => {
    e.stopPropagation();
    const initialHex = interpolateHexInRange(hexes, 0.5);
    if (onSelectColor) {
      onSelectColor(initialHex, itemName);
    }
    if (category === "flower" || category === "stone") {
      setInspectedSwatch({ itemName, hexes, ratio: 0.5 });
    }
  };

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return config.rows.filter((row) => {
      if (selectedGroup !== "all" && row.group !== selectedGroup) {
        return false;
      }
      const hexes = row.colorHexes ?? (row.colorHex ? [row.colorHex] : []);
      const colorFamilies =
        category === "flower" || category === "stone"
          ? hexes.map(getColorFamilyByHex)
          : [];
      if (
        (category === "flower" || category === "stone") &&
        selectedColorFamily !== "all" &&
        !colorFamilies.includes(selectedColorFamily)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        row.col1.toLowerCase().includes(q) ||
        row.col2.toLowerCase().includes(q) ||
        row.col3.toLowerCase().includes(q) ||
        colorFamilies.some((fam) => fam.toLowerCase().includes(q))
      );
    });
  }, [category, config.rows, query, selectedColorFamily, selectedGroup]);

  const handleRowAction = (row: DictionaryRow) => {
    if (category === "color" && onSelectColor && row.colorHex) {
      onSelectColor(row.colorHex, row.col1);
      return;
    }
    if (onSelectMotif) {
      const hexes =
        row.colorHexes ?? (row.colorHex ? [row.colorHex] : undefined);
      onSelectMotif(row.col1, category, hexes);
    }
  };

  const hasInteractiveAction =
    (category === "color" && Boolean(onSelectColor)) || Boolean(onSelectMotif);

  if (category === "idea") {
    return (
      <div className="space-y-3">
        {hasInteractiveAction && (
          <p className="text-[11px] text-foreground-muted">
            行をタップすると編集中のキャラクターへ反映されます
          </p>
        )}
        {allowCategorySwitch && (
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleCategorySelect(tab.key)}
                className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                  category === tab.key
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border-subtle bg-surface text-foreground-muted hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
        <IdeaDictionaryPanel
          onSelectMotif={
            onSelectMotif ? (text) => onSelectMotif(text, "idea") : undefined
          }
          compact={compact}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {hasInteractiveAction && (
        <p className="text-[11px] text-foreground-muted">
          行をタップすると編集中のキャラクターへ反映されます
        </p>
      )}
      {/* カテゴリ切替タブ（2分割パネル時） */}
      {allowCategorySwitch && (
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleCategorySelect(tab.key)}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                category === tab.key
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border-subtle bg-surface text-foreground-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* 🔍 検索バー ＋ 外部検索リンク */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 ${
          compact ? "" : "px-3 sm:px-0"
        }`}
      >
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="検索"
            placeholder="検索"
            className="w-full bg-transparent text-sm text-foreground outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {query.trim() && (
            <a
              href={buildKeywordSearchUrl(
                query,
                config.title.replace("辞書 - ", "")
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-link hover:underline"
            >
              <span>「{query.trim()}」を外部検索</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          <span className="text-xs text-foreground-muted">
            {filteredRows.length} 件
          </span>
        </div>
      </div>

      {/* グループ絞り込みタグ（星・色など） */}
      {filters.length > 0 && (
        <div
          className={`flex flex-wrap gap-1.5 ${
            compact ? "" : "px-3 sm:px-0"
          }`}
        >
          <button
            type="button"
            onClick={() => setSelectedGroup("all")}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
              selectedGroup === "all"
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
            }`}
          >
            すべて
          </button>
          {filters.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setSelectedGroup(group)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                selectedGroup === group
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      )}

      {/* 花・石カテゴリ用：色系統絞り込みタグ */}
      {(category === "flower" || category === "stone") && (
        <div
          className={`flex flex-wrap items-center gap-1.5 ${
            compact ? "" : "px-3 sm:px-0"
          }`}
        >
          <span className="mr-0.5 text-[11px] font-semibold text-foreground-muted">
            色：
          </span>
          <button
            type="button"
            onClick={() => setSelectedColorFamily("all")}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
              selectedColorFamily === "all"
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
            }`}
          >
            すべて
          </button>
          {COLOR_FAMILY_FILTERS.map((fam) => (
            <button
              key={fam}
              type="button"
              onClick={() => setSelectedColorFamily(fam)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                selectedColorFamily === fam
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border-subtle bg-surface text-foreground-muted hover:text-foreground"
              }`}
            >
              {fam}
            </button>
          ))}
        </div>
      )}

      {/* 色カテゴリ用：規格注記 ＋ 外部色見本検索 */}
      {category === "color" && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 text-xs text-foreground-muted ${
            compact ? "" : "px-3 sm:px-0"
          }`}
        >
          <span>
            ※ W3C CSS標準色およびJIS慣用色名の代表値を収録しています
          </span>
          <a
            href={buildKeywordSearchUrl("色見本 慣用色名", "")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-0.5 font-medium text-link hover:underline"
          >
            <span>色見本を外部で検索</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}

      {/* 花カテゴリ用：日付からの誕生花・花個紋 外部検索バー */}
      {category === "flower" && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2.5 border-y border-border-subtle bg-surface px-3.5 py-2.5 text-xs sm:rounded-xl sm:border ${
            compact ? "rounded-lg border" : ""
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-foreground-muted">
              日付から外部で調べる：
            </span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              aria-label="月"
              value={searchMonth}
              onChange={(e) => setSearchMonth(e.target.value)}
              className="w-9 border-b border-border-subtle bg-transparent py-0.5 text-center text-sm text-foreground outline-none focus:border-foreground"
            />
            <span className="text-foreground-muted">月</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              aria-label="日"
              value={searchDay}
              onChange={(e) => setSearchDay(e.target.value)}
              className="w-9 border-b border-border-subtle bg-transparent py-0.5 text-center text-sm text-foreground outline-none focus:border-foreground"
            />
            <span className="text-foreground-muted">日</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={buildBirthFlowerSearchUrl(searchMonth, searchDay)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-link hover:underline"
            >
              <span>誕生花を検索</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={buildHanakomonSearchUrl(searchMonth, searchDay)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-link hover:underline"
            >
              <span>花個紋を検索</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      )}

      {/* 辞書リスト / テーブルエリア */}
      <div
        className={`overflow-x-auto border-y border-border-subtle bg-surface sm:rounded-xl sm:border ${
          compact ? "rounded-lg border" : ""
        }`}
      >
        {useCardOnNarrow && (
          <div
            className={`divide-y divide-border-subtle ${
              compact ? "" : "sm:hidden"
            }`}
          >
            {filteredRows.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-foreground-muted">
                該当する項目がありません
              </p>
            ) : (
              filteredRows.map((row, index) => {
                const usingChars = findUsingCharacters(
                  category,
                  row,
                  characters
                );
                const showColorInFirstCol =
                  category === "color" || category === "stone";
                const flowerColors =
                  row.colorHexes ?? (row.colorHex ? [row.colorHex] : []);
                const rowActionClass = hasInteractiveAction
                  ? "cursor-pointer transition hover:bg-surface-muted/70"
                  : "";

                if (showColorInFirstCol && row.colorHex) {
                  const stoneColors =
                    category === "stone" && row.colorHexes?.length
                      ? row.colorHexes
                      : [row.colorHex];
                  const swatchBackground =
                    stoneColors.length >= 2
                      ? `linear-gradient(135deg, ${stoneColors.join(", ")})`
                      : row.colorHex;
                  return (
                    <div
                      key={`${row.col1}-card-${index}`}
                      onClick={
                        hasInteractiveAction
                          ? () => handleRowAction(row)
                          : undefined
                      }
                      className={`flex items-center gap-3.5 px-3.5 py-3 text-xs ${rowActionClass}`}
                    >
                      {category === "stone" ? (
                        <button
                          type="button"
                          onClick={(e) =>
                            handleSwatchClick(e, stoneColors, row.col1)
                          }
                          title="色の幅とカラーコードを見る"
                          aria-label={`${row.col1}の色を確認`}
                          className="h-11 w-11 shrink-0 rounded-xl border border-black/20 shadow-xs transition hover:scale-105"
                          style={{ background: swatchBackground }}
                        />
                      ) : (
                        <span
                          className="h-11 w-11 shrink-0 rounded-full border border-black/15 shadow-xs"
                          style={{ backgroundColor: row.colorHex }}
                        />
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 font-medium text-foreground">
                            <span className="text-sm font-semibold">
                              {row.col1}
                            </span>
                            {hasInteractiveAction && (
                              <span className="shrink-0 rounded border border-border-subtle bg-surface-muted/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted">
                                {category === "color" ? "選択" : "＋追加"}
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-foreground-muted">
                            {row.col2}
                          </span>
                        </div>
                        <p className="leading-relaxed text-foreground">
                          {row.col3}
                        </p>
                        {usingChars.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {usingChars.map((char) => (
                              <span
                                key={char.id}
                                className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-muted/70 px-2 py-0.5 text-[10px] font-normal text-foreground-muted"
                              >
                                <span
                                  className="h-2 w-2 rounded-full border border-black/15"
                                  style={{
                                    backgroundColor:
                                      char.mainColors[0] ?? "#888888",
                                  }}
                                />
                                <span>{char.name}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                if (category === "flower") {
                  return (
                    <div
                      key={`${row.col1}-card-${index}`}
                      onClick={
                        hasInteractiveAction
                          ? () => handleRowAction(row)
                          : undefined
                      }
                      className={`flex items-center justify-between gap-3 px-3.5 py-3 text-xs ${rowActionClass}`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-foreground">
                          <span className="text-sm font-semibold">
                            {row.col1}
                          </span>
                          <a
                            href={buildFlowerPhotoSearchUrl(row.col1)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-link hover:underline"
                          >
                            <span>写真</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                          {hasInteractiveAction && (
                            <span className="shrink-0 rounded border border-border-subtle bg-surface-muted/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted">
                              ＋追加
                            </span>
                          )}
                        </div>
                        <p className="leading-relaxed text-foreground">
                          {row.col3}
                        </p>
                        {usingChars.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {usingChars.map((char) => (
                              <span
                                key={char.id}
                                className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-muted/70 px-2 py-0.5 text-[10px] font-normal text-foreground-muted"
                              >
                                <span
                                  className="h-2 w-2 rounded-full border border-black/15"
                                  style={{
                                    backgroundColor:
                                      char.mainColors[0] ?? "#888888",
                                  }}
                                />
                                <span>{char.name}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {flowerColors.length > 0 && (
                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                          {flowerColors.map((hex, cIdx) => (
                            <button
                              key={`card-fc-${cIdx}`}
                              type="button"
                              onClick={(e) =>
                                handleSwatchClick(e, [hex], row.col1)
                              }
                              title="色の幅とカラーコードを見る"
                              aria-label={`${row.col1}の色を確認`}
                              className="h-8 w-8 shrink-0 rounded-full border border-black/20 shadow-xs transition hover:scale-105"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <div
                    key={`${row.col1}-card-${index}`}
                    onClick={
                      hasInteractiveAction
                        ? () => handleRowAction(row)
                        : undefined
                    }
                    className={`space-y-1.5 px-3.5 py-3 text-xs ${rowActionClass}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-foreground">
                        <span className="text-sm font-semibold">{row.col1}</span>
                        {hasInteractiveAction && (
                          <span className="shrink-0 rounded border border-border-subtle bg-surface-muted/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted">
                            ＋追加
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-foreground-muted">
                        {row.col2}
                      </span>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <p className="min-w-0 flex-1 leading-relaxed text-foreground">
                        {row.col3}
                      </p>
                      {category === "constellation" && (
                        <a
                          href={buildConstellationDetailSearchUrl(row.col1)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-link hover:underline"
                        >
                          <span>詳細</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>

                    {usingChars.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {usingChars.map((char) => (
                          <span
                            key={char.id}
                            className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-muted/70 px-2 py-0.5 text-[10px] font-normal text-foreground-muted"
                          >
                            <span
                              className="h-2 w-2 rounded-full border border-black/15"
                              style={{
                                backgroundColor:
                                  char.mainColors[0] ?? "#888888",
                              }}
                            />
                            <span>{char.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        <table
          className={`w-full border-collapse text-left text-xs sm:text-sm ${
            useCardOnNarrow ? (compact ? "hidden" : "hidden sm:table") : ""
          }`}
        >
          <thead>
            <tr className="border-b border-border-subtle bg-surface-muted font-bold text-foreground">
              <th
                className={`border-r border-border-subtle whitespace-nowrap ${
                  compact ? "px-2.5 py-2" : "px-3 py-3 sm:px-5"
                }`}
              >
                {config.headers[0]}
              </th>
              <th
                className={`border-r border-border-subtle whitespace-nowrap ${
                  compact ? "px-2.5 py-2" : "px-3 py-3 sm:px-5"
                }`}
              >
                {config.headers[1]}
              </th>
              <th
                className={`whitespace-nowrap ${
                  compact ? "px-2.5 py-2" : "px-3 py-3 sm:px-5"
                }`}
              >
                {config.headers[2]}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-8 text-center text-xs text-foreground-muted"
                >
                  該当する項目がありません
                </td>
              </tr>
            ) : (
              filteredRows.map((row, index) => {
                const usingChars = findUsingCharacters(
                  category,
                  row,
                  characters
                );
                const showColorInFirstCol =
                  category === "color" || category === "stone";
                const flowerColors =
                  row.colorHexes ?? (row.colorHex ? [row.colorHex] : []);
                return (
                  <tr
                    key={`${row.col1}-${index}`}
                    onClick={
                      hasInteractiveAction
                        ? () => handleRowAction(row)
                        : undefined
                    }
                    className={`border-b border-border-subtle last:border-b-0 ${
                      hasInteractiveAction
                        ? "cursor-pointer transition hover:bg-surface-muted/70"
                        : "hover:bg-surface-muted/40"
                    }`}
                  >
                    <td
                      className={`border-r border-border-subtle font-medium text-foreground ${
                        compact ? "px-2.5 py-2" : "px-3 py-3 sm:px-5"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {showColorInFirstCol && row.colorHex && (() => {
                            const stoneColors =
                              category === "stone" && row.colorHexes?.length
                                ? row.colorHexes
                                : [row.colorHex];
                            const swatchBackground =
                              stoneColors.length >= 2
                                ? `linear-gradient(135deg, ${stoneColors.join(", ")})`
                                : row.colorHex;
                            return category === "stone" ? (
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleSwatchClick(e, stoneColors, row.col1)
                                }
                                title="色の幅とカラーコードを見る"
                                aria-label={`${row.col1}の色を確認`}
                                className="h-7 w-7 shrink-0 rounded-lg border border-black/20 transition hover:scale-110"
                                style={{ background: swatchBackground }}
                              />
                            ) : (
                              <span
                                className="h-7 w-7 shrink-0 rounded-full border border-black/15"
                                style={{ backgroundColor: row.colorHex }}
                              />
                            );
                          })()}
                          <span>{row.col1}</span>
                          {category === "flower" && (
                            <a
                              href={buildFlowerPhotoSearchUrl(row.col1)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-link hover:underline"
                            >
                              <span>写真</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                        {hasInteractiveAction && (
                          <span className="shrink-0 rounded border border-border-subtle bg-surface-muted/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground-muted">
                            {category === "color" ? "選択" : "＋追加"}
                          </span>
                        )}
                      </div>
                      {usingChars.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {usingChars.map((char) => (
                            <span
                              key={char.id}
                              className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-muted/70 px-2 py-0.5 text-[10px] font-normal text-foreground-muted"
                            >
                              <span
                                className="h-2 w-2 rounded-full border border-black/15"
                                style={{
                                  backgroundColor:
                                    char.mainColors[0] ?? "#888888",
                                }}
                              />
                              <span>{char.name}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td
                      className={`border-r border-border-subtle text-foreground-muted ${
                        compact ? "px-2.5 py-2" : "px-3 py-3 sm:px-5"
                      }`}
                    >
                      <span className="inline-flex flex-wrap items-center gap-1.5">
                        {category === "flower" &&
                          flowerColors.map((hex, cIdx) => (
                            <button
                              key={`fc-${cIdx}`}
                              type="button"
                              onClick={(e) =>
                                handleSwatchClick(e, [hex], row.col1)
                              }
                              title="色の幅とカラーコードを見る"
                              aria-label={`${row.col1}の色を確認`}
                              className="h-7 w-7 shrink-0 rounded-full border border-black/20 transition hover:scale-110"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        {!(category === "flower" && flowerColors.length > 0) && (
                          <span className="font-mono text-xs">{row.col2}</span>
                        )}
                      </span>
                    </td>
                    <td
                      className={`text-foreground ${
                        compact ? "px-2.5 py-2" : "px-3 py-3 sm:px-5"
                      }`}
                    >
                      {category === "constellation" ? (
                        <div className="flex items-end justify-between gap-2">
                          <span className="min-w-0 flex-1">{row.col3}</span>
                          <a
                            href={buildConstellationDetailSearchUrl(row.col1)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-link hover:underline"
                          >
                            <span>詳細</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>
                      ) : (
                        row.col3
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {inspectedSwatch &&
        (category === "flower" || category === "stone") &&
        (() => {
          const stops = buildColorRangeStops(inspectedSwatch.hexes);
          const activeHex = interpolateHexInRange(
            inspectedSwatch.hexes,
            inspectedSwatch.ratio
          );
          const colorInfo = findNearestColorInfoByHex(activeHex);
          return (
            <div
              role="status"
              className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 space-y-2.5 rounded-xl border border-border-subtle bg-surface p-3.5 shadow-lg"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`h-11 w-11 shrink-0 border border-black/15 shadow-xs ${
                    category === "stone" ? "rounded-xl" : "rounded-full"
                  }`}
                  style={{ backgroundColor: activeHex }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground-muted">
                    {inspectedSwatch.itemName}（目安の色幅）
                  </p>
                  <p className="font-mono text-sm font-bold uppercase text-foreground">
                    {activeHex}
                  </p>
                  {colorInfo && (
                    <p className="truncate text-xs text-foreground-muted">
                      {colorInfo.isExact
                        ? colorInfo.name
                        : `${colorInfo.name} に近い色`}
                    </p>
                  )}
                </div>
                {onSelectColor && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectColor(activeHex, inspectedSwatch.itemName)
                    }
                    className="shrink-0 rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-semibold text-accent-foreground transition hover:opacity-90"
                  >
                    この色を反映
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectedSwatch(null)}
                  aria-label="閉じる"
                  className="rounded-lg px-2 py-1 text-sm text-foreground-muted hover:bg-surface-muted hover:text-foreground"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={inspectedSwatch.ratio}
                  aria-label="色の幅を調整"
                  onChange={(e) =>
                    setInspectedSwatch((prev) =>
                      prev
                        ? { ...prev, ratio: parseFloat(e.target.value) }
                        : null
                    )
                  }
                  className="h-3 w-full cursor-pointer appearance-none rounded-full border border-black/15"
                  style={{
                    background: `linear-gradient(to right, ${stops.join(", ")})`,
                  }}
                />
              </div>
            </div>
          );
        })()}
    </div>
  );
}
