/**
 * ローカル保存（localStorage）と Supabase クラウド同期、およびバリデーション処理。
 * 世界観とキャラクターのデータを管理し、useSyncExternalStore 用の購読機能を提供します。
 */
import { getSupabaseClient } from "@/lib/supabase";
import {
  SETTING_LIMITS,
  type CharacterCard,
  type CharacterCardInput,
  type CustomField,
  type MotifItem,
  type WorldCard,
  type WorldCardInput,
} from "@/types/setting";

const WORLDS_KEY = "myocbook_worlds_v1";
const CHARACTERS_KEY = "myocbook_characters_v1";
const DATA_EVENT = "myocbook-data-changed";

const EMPTY_WORLDS: WorldCard[] = [];
const EMPTY_CHARACTERS: CharacterCard[] = [];

let cachedWorldsRaw: string | null = null;
let cachedWorlds: WorldCard[] = EMPTY_WORLDS;

let cachedCharactersRaw: string | null = null;
let cachedCharacters: CharacterCard[] = EMPTY_CHARACTERS;

let activeUserId: string | null = null;
let cloudWorlds: WorldCard[] = EMPTY_WORLDS;
let cloudCharacters: CharacterCard[] = EMPTY_CHARACTERS;

/** ユニークIDを生成します */
export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** 16進カラーコード（#RRGGBB）の形式を検証します */
export function isValidHexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

/** 世界観入力のバリデーションを行います */
export function validateWorldInput(input: WorldCardInput): string | null {
  const trimmed = input.name.trim();
  if (trimmed.length === 0) {
    return "世界名を入力してください。";
  }
  if (trimmed.length > SETTING_LIMITS.NAME_MAX) {
    return `世界名は${SETTING_LIMITS.NAME_MAX}文字以内で入力してください。`;
  }
  if (input.summary.length > SETTING_LIMITS.SUMMARY_MAX) {
    return `概要は${SETTING_LIMITS.SUMMARY_MAX}文字以内で入力してください。`;
  }
  if (
    input.mainColors.length < SETTING_LIMITS.MAIN_COLORS_MIN ||
    input.mainColors.length > SETTING_LIMITS.MAIN_COLORS_MAX
  ) {
    return `メインカラーは${SETTING_LIMITS.MAIN_COLORS_MIN}〜${SETTING_LIMITS.MAIN_COLORS_MAX}色で指定してください。`;
  }
  if (input.subColors.length > SETTING_LIMITS.SUB_COLORS_MAX) {
    return `サブカラーは最大${SETTING_LIMITS.SUB_COLORS_MAX}色までです。`;
  }
  if (![...input.mainColors, ...input.subColors].every(isValidHexColor)) {
    return "カラーコードの形式が正しくありません。";
  }
  for (const field of input.customFields) {
    if (field.label.length > SETTING_LIMITS.FIELD_LABEL_MAX) {
      return `項目名は${SETTING_LIMITS.FIELD_LABEL_MAX}文字以内で入力してください。`;
    }
    if (field.value.length > SETTING_LIMITS.FIELD_VALUE_MAX) {
      return `設定内容は${SETTING_LIMITS.FIELD_VALUE_MAX}文字以内で入力してください。`;
    }
  }
  return null;
}

/** キャラクター入力のバリデーションを行います */
export function validateCharacterInput(input: CharacterCardInput): string | null {
  const trimmed = input.name.trim();
  if (trimmed.length === 0) {
    return "名前を入力してください。";
  }
  if (trimmed.length > SETTING_LIMITS.NAME_MAX) {
    return `名前は${SETTING_LIMITS.NAME_MAX}文字以内で入力してください。`;
  }
  if (input.nameKana.length > SETTING_LIMITS.NAME_KANA_MAX) {
    return `ふりがなは${SETTING_LIMITS.NAME_KANA_MAX}文字以内で入力してください。`;
  }
  if (input.birthday.length > SETTING_LIMITS.BIRTHDAY_MAX) {
    return `誕生日は${SETTING_LIMITS.BIRTHDAY_MAX}文字以内で入力してください。`;
  }
  if (input.age.length > SETTING_LIMITS.AGE_MAX) {
    return `年齢は${SETTING_LIMITS.AGE_MAX}文字以内で入力してください。`;
  }
  if (input.gender.length > SETTING_LIMITS.GENDER_MAX) {
    return `性別は${SETTING_LIMITS.GENDER_MAX}文字以内で入力してください。`;
  }
  if (input.motif.length > SETTING_LIMITS.MOTIF_MAX) {
    return `モチーフは${SETTING_LIMITS.MOTIF_MAX}文字以内で入力してください。`;
  }
  if (
    input.mainColors.length < SETTING_LIMITS.MAIN_COLORS_MIN ||
    input.mainColors.length > SETTING_LIMITS.MAIN_COLORS_MAX
  ) {
    return `メインカラーは${SETTING_LIMITS.MAIN_COLORS_MIN}〜${SETTING_LIMITS.MAIN_COLORS_MAX}色で指定してください。`;
  }
  if (input.subColors.length > SETTING_LIMITS.SUB_COLORS_MAX) {
    return `サブカラーは最大${SETTING_LIMITS.SUB_COLORS_MAX}色までです。`;
  }
  if (![...input.mainColors, ...input.subColors].every(isValidHexColor)) {
    return "カラーコードの形式が正しくありません。";
  }
  for (const field of input.customFields) {
    if (field.label.length > SETTING_LIMITS.FIELD_LABEL_MAX) {
      return `項目名は${SETTING_LIMITS.FIELD_LABEL_MAX}文字以内で入力してください。`;
    }
    if (field.value.length > SETTING_LIMITS.FIELD_VALUE_MAX) {
      return `設定内容は${SETTING_LIMITS.FIELD_VALUE_MAX}文字以内で入力してください。`;
    }
  }
  return null;
}

function sanitizeCustomFields(fields: CustomField[]): CustomField[] {
  return fields
    .map((f) => ({
      id: f.id,
      label: f.label.trim().slice(0, SETTING_LIMITS.FIELD_LABEL_MAX),
      value: f.value.trim().slice(0, SETTING_LIMITS.FIELD_VALUE_MAX),
    }))
    .filter((f) => f.label.length > 0 || f.value.length > 0)
    .slice(0, SETTING_LIMITS.CUSTOM_FIELDS_MAX);
}

function sanitizeMotifItems(items: MotifItem[]): MotifItem[] {
  return items
    .map((item) => ({
      id: item.id,
      name: item.name.trim().slice(0, SETTING_LIMITS.MOTIF_MAX),
      colorHexes: item.colorHexes?.filter(isValidHexColor),
    }))
    .filter((item) => item.name.length > 0)
    .slice(0, SETTING_LIMITS.MOTIF_ITEMS_MAX);
}

/** ストレージ変更の購読（useSyncExternalStore 用） */
export function subscribeData(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === WORLDS_KEY || e.key === CHARACTERS_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(DATA_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(DATA_EVENT, onStoreChange);
  };
}

function readLocalWorlds(): WorldCard[] {
  if (typeof window === "undefined") return EMPTY_WORLDS;
  try {
    const raw = window.localStorage.getItem(WORLDS_KEY);
    if (!raw) {
      cachedWorldsRaw = null;
      cachedWorlds = EMPTY_WORLDS;
      return EMPTY_WORLDS;
    }
    if (raw === cachedWorldsRaw) return cachedWorlds;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_WORLDS;
    cachedWorldsRaw = raw;
    cachedWorlds = parsed as WorldCard[];
    return cachedWorlds;
  } catch {
    return EMPTY_WORLDS;
  }
}

function readLocalCharacters(): CharacterCard[] {
  if (typeof window === "undefined") return EMPTY_CHARACTERS;
  try {
    const raw = window.localStorage.getItem(CHARACTERS_KEY);
    if (!raw) {
      cachedCharactersRaw = null;
      cachedCharacters = EMPTY_CHARACTERS;
      return EMPTY_CHARACTERS;
    }
    if (raw === cachedCharactersRaw) return cachedCharacters;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_CHARACTERS;
    cachedCharactersRaw = raw;
    cachedCharacters = parsed as CharacterCard[];
    return cachedCharacters;
  } catch {
    return EMPTY_CHARACTERS;
  }
}

interface DbWorldRow {
  id: string;
  user_id: string;
  name: string;
  summary: string | null;
  main_colors: string[] | null;
  sub_colors: string[] | null;
  custom_fields: CustomField[] | null;
  created_at: string;
  updated_at: string;
}

interface DbCharacterRow {
  id: string;
  user_id: string;
  name: string;
  name_kana: string | null;
  world_id: string | null;
  birthday: string | null;
  age: string | null;
  gender: string | null;
  motif: string | null;
  motif_items: MotifItem[] | null;
  main_colors: string[] | null;
  sub_colors: string[] | null;
  custom_fields: CustomField[] | null;
  created_at: string;
  updated_at: string;
}

function mapDbRowToWorld(row: DbWorldRow): WorldCard {
  return {
    id: row.id,
    name: row.name,
    summary: row.summary ?? "",
    mainColors: Array.isArray(row.main_colors) ? row.main_colors : [],
    subColors: Array.isArray(row.sub_colors) ? row.sub_colors : [],
    customFields: Array.isArray(row.custom_fields) ? row.custom_fields : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapWorldToDbRow(card: WorldCard, userId: string): DbWorldRow {
  return {
    id: card.id,
    user_id: userId,
    name: card.name,
    summary: card.summary,
    main_colors: card.mainColors ?? [],
    sub_colors: card.subColors ?? [],
    custom_fields: card.customFields ?? [],
    created_at: card.createdAt,
    updated_at: card.updatedAt,
  };
}

function mapDbRowToCharacter(row: DbCharacterRow): CharacterCard {
  return {
    id: row.id,
    name: row.name,
    nameKana: row.name_kana ?? "",
    worldId: row.world_id ?? null,
    birthday: row.birthday ?? "",
    age: row.age ?? "",
    gender: row.gender ?? "",
    motif: row.motif ?? "",
    motifItems: Array.isArray(row.motif_items) ? row.motif_items : [],
    mainColors: Array.isArray(row.main_colors) ? row.main_colors : [],
    subColors: Array.isArray(row.sub_colors) ? row.sub_colors : [],
    customFields: Array.isArray(row.custom_fields) ? row.custom_fields : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCharacterToDbRow(
  card: CharacterCard,
  userId: string
): DbCharacterRow {
  return {
    id: card.id,
    user_id: userId,
    name: card.name,
    name_kana: card.nameKana ?? "",
    world_id: card.worldId,
    birthday: card.birthday,
    age: card.age ?? "",
    gender: card.gender,
    motif: card.motif,
    motif_items: card.motifItems ?? [],
    main_colors: card.mainColors,
    sub_colors: card.subColors,
    custom_fields: card.customFields,
    created_at: card.createdAt,
    updated_at: card.updatedAt,
  };
}

/** ログイン状態に応じてクラウドデータを同期します */
export async function setCloudUserAndSync(
  userId: string | null
): Promise<void> {
  if (!userId) {
    activeUserId = null;
    cloudWorlds = EMPTY_WORLDS;
    cloudCharacters = EMPTY_CHARACTERS;
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(DATA_EVENT));
    }
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) return;

  activeUserId = userId;
  const [worldsRes, charsRes] = await Promise.all([
    supabase
      .from("worlds")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("characters")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false }),
  ]);

  if (!worldsRes.error && Array.isArray(worldsRes.data)) {
    cloudWorlds = (worldsRes.data as DbWorldRow[]).map(mapDbRowToWorld);
  }
  if (!charsRes.error && Array.isArray(charsRes.data)) {
    cloudCharacters = (charsRes.data as DbCharacterRow[]).map(
      mapDbRowToCharacter
    );
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DATA_EVENT));
  }
}

/** この端末の localStorage に保存されたゲストデータの件数を返します */
export function hasLocalGuestData(): {
  worldsCount: number;
  charactersCount: number;
} {
  return {
    worldsCount: readLocalWorlds().length,
    charactersCount: readLocalCharacters().length,
  };
}

/** 未ログイン時に localStorage へ作成したデータをクラウドへ引き継ぎます */
export async function migrateLocalGuestDataToCloud(): Promise<{
  worlds: number;
  characters: number;
}> {
  if (!activeUserId) {
    throw new Error("ログインが必要です。");
  }
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase の設定が見つかりません。");
  }

  const localWorlds = readLocalWorlds();
  const localCharacters = readLocalCharacters();

  if (localWorlds.length > 0) {
    const worldRows = localWorlds.map((w) =>
      mapWorldToDbRow(w, activeUserId!)
    );
    const { error } = await supabase.from("worlds").upsert(worldRows);
    if (error) throw error;
  }

  if (localCharacters.length > 0) {
    const charRows = localCharacters.map((c) =>
      mapCharacterToDbRow(c, activeUserId!)
    );
    const { error } = await supabase.from("characters").upsert(charRows);
    if (error) throw error;
  }

  if (typeof window !== "undefined") {
    window.localStorage.removeItem(WORLDS_KEY);
    window.localStorage.removeItem(CHARACTERS_KEY);
    cachedWorldsRaw = null;
    cachedWorlds = EMPTY_WORLDS;
    cachedCharactersRaw = null;
    cachedCharacters = EMPTY_CHARACTERS;
  }

  await setCloudUserAndSync(activeUserId);
  return {
    worlds: localWorlds.length,
    characters: localCharacters.length,
  };
}

/** 世界観一覧を読み込みます */
export function loadWorlds(): WorldCard[] {
  if (activeUserId) return cloudWorlds;
  return readLocalWorlds();
}

export function getServerWorldsSnapshot(): WorldCard[] {
  return EMPTY_WORLDS;
}

function saveWorlds(worlds: WorldCard[]): void {
  if (typeof window === "undefined") return;
  if (activeUserId) {
    cloudWorlds = worlds;
    window.dispatchEvent(new Event(DATA_EVENT));
    return;
  }
  const serialized = JSON.stringify(worlds);
  window.localStorage.setItem(WORLDS_KEY, serialized);
  cachedWorldsRaw = serialized;
  cachedWorlds = worlds;
  window.dispatchEvent(new Event(DATA_EVENT));
}

export function createWorldCard(input: WorldCardInput): WorldCard {
  const now = new Date().toISOString();
  const card: WorldCard = {
    id: createId(),
    name: input.name.trim().slice(0, SETTING_LIMITS.NAME_MAX),
    summary: input.summary.trim().slice(0, SETTING_LIMITS.SUMMARY_MAX),
    mainColors: input.mainColors.slice(0, SETTING_LIMITS.MAIN_COLORS_MAX),
    subColors: input.subColors.slice(0, SETTING_LIMITS.SUB_COLORS_MAX),
    customFields: sanitizeCustomFields(input.customFields),
    createdAt: now,
    updatedAt: now,
  };
  saveWorlds([card, ...loadWorlds()]);
  if (activeUserId) {
    const supabase = getSupabaseClient();
    void supabase
      ?.from("worlds")
      .upsert(mapWorldToDbRow(card, activeUserId))
      .then(({ error }) => {
        if (error) console.error("世界観の作成同期に失敗:", error);
      });
  }
  return card;
}

export function updateWorldCard(id: string, input: WorldCardInput): void {
  const now = new Date().toISOString();
  let updatedCard: WorldCard | null = null;
  const updated = loadWorlds().map((w) => {
    if (w.id !== id) return w;
    updatedCard = {
      ...w,
      name: input.name.trim().slice(0, SETTING_LIMITS.NAME_MAX),
      summary: input.summary.trim().slice(0, SETTING_LIMITS.SUMMARY_MAX),
      mainColors: input.mainColors.slice(0, SETTING_LIMITS.MAIN_COLORS_MAX),
      subColors: input.subColors.slice(0, SETTING_LIMITS.SUB_COLORS_MAX),
      customFields: sanitizeCustomFields(input.customFields),
      updatedAt: now,
    };
    return updatedCard;
  });
  saveWorlds(updated);
  if (activeUserId && updatedCard) {
    const supabase = getSupabaseClient();
    void supabase
      ?.from("worlds")
      .upsert(mapWorldToDbRow(updatedCard, activeUserId))
      .then(({ error }) => {
        if (error) console.error("世界観の更新同期に失敗:", error);
      });
  }
}

/** 指定した世界に所属させるキャラクター一覧をまとめて更新します */
export function assignCharactersToWorld(
  worldId: string,
  selectedCharacterIds: string[]
): void {
  const selectedSet = new Set(selectedCharacterIds);
  const now = new Date().toISOString();
  const changedChars: CharacterCard[] = [];
  const updated = loadCharacters().map((c) => {
    if (selectedSet.has(c.id)) {
      if (c.worldId === worldId) return c;
      const next = { ...c, worldId, updatedAt: now };
      changedChars.push(next);
      return next;
    }
    if (c.worldId === worldId) {
      const next = { ...c, worldId: null, updatedAt: now };
      changedChars.push(next);
      return next;
    }
    return c;
  });
  saveCharacters(updated);
  if (activeUserId && changedChars.length > 0) {
    const supabase = getSupabaseClient();
    const uid = activeUserId;
    void supabase
      ?.from("characters")
      .upsert(changedChars.map((c) => mapCharacterToDbRow(c, uid)))
      .then(({ error }) => {
        if (error) console.error("所属キャラクター更新同期に失敗:", error);
      });
  }
}

/** 世界観を削除します。deleteAssignedCharacters が true の場合は所属キャラクターも削除します */
export function deleteWorldCard(
  id: string,
  deleteAssignedCharacters = false
): void {
  saveWorlds(loadWorlds().filter((w) => w.id !== id));
  const currentChars = loadCharacters();
  const updatedChars = deleteAssignedCharacters
    ? currentChars.filter((c) => c.worldId !== id)
    : currentChars.map((c) => (c.worldId === id ? { ...c, worldId: null } : c));
  saveCharacters(updatedChars);
  if (activeUserId) {
    const supabase = getSupabaseClient();
    const uid = activeUserId;
    if (deleteAssignedCharacters) {
      void supabase
        ?.from("characters")
        .delete()
        .eq("user_id", uid)
        .eq("world_id", id)
        .then(({ error }) => {
          if (error) console.error("所属キャラクター削除同期に失敗:", error);
        });
    }
    void supabase
      ?.from("worlds")
      .delete()
      .eq("user_id", uid)
      .eq("id", id)
      .then(({ error }) => {
        if (error) console.error("世界観の削除同期に失敗:", error);
      });
  }
}

/** キャラクター一覧を読み込みます */
export function loadCharacters(): CharacterCard[] {
  if (activeUserId) return cloudCharacters;
  return readLocalCharacters();
}

export function getServerCharactersSnapshot(): CharacterCard[] {
  return EMPTY_CHARACTERS;
}

function saveCharacters(characters: CharacterCard[]): void {
  if (typeof window === "undefined") return;
  if (activeUserId) {
    cloudCharacters = characters;
    window.dispatchEvent(new Event(DATA_EVENT));
    return;
  }
  const serialized = JSON.stringify(characters);
  window.localStorage.setItem(CHARACTERS_KEY, serialized);
  cachedCharactersRaw = serialized;
  cachedCharacters = characters;
  window.dispatchEvent(new Event(DATA_EVENT));
}

export function createCharacterCard(input: CharacterCardInput): CharacterCard {
  const now = new Date().toISOString();
  const card: CharacterCard = {
    id: createId(),
    name: input.name.trim().slice(0, SETTING_LIMITS.NAME_MAX),
    nameKana: input.nameKana.trim().slice(0, SETTING_LIMITS.NAME_KANA_MAX),
    worldId: input.worldId,
    birthday: input.birthday.trim().slice(0, SETTING_LIMITS.BIRTHDAY_MAX),
    age: input.age.trim().slice(0, SETTING_LIMITS.AGE_MAX),
    gender: input.gender.trim().slice(0, SETTING_LIMITS.GENDER_MAX),
    motif: input.motif.trim().slice(0, SETTING_LIMITS.MOTIF_MAX),
    motifItems: sanitizeMotifItems(input.motifItems),
    mainColors: input.mainColors.slice(0, SETTING_LIMITS.MAIN_COLORS_MAX),
    subColors: input.subColors.slice(0, SETTING_LIMITS.SUB_COLORS_MAX),
    customFields: sanitizeCustomFields(input.customFields),
    createdAt: now,
    updatedAt: now,
  };
  saveCharacters([card, ...loadCharacters()]);
  if (activeUserId) {
    const supabase = getSupabaseClient();
    void supabase
      ?.from("characters")
      .upsert(mapCharacterToDbRow(card, activeUserId))
      .then(({ error }) => {
        if (error) console.error("キャラクター作成同期に失敗:", error);
      });
  }
  return card;
}

export function updateCharacterCard(id: string, input: CharacterCardInput): void {
  const now = new Date().toISOString();
  let updatedCard: CharacterCard | null = null;
  const updated = loadCharacters().map((c) => {
    if (c.id !== id) return c;
    updatedCard = {
      ...c,
      name: input.name.trim().slice(0, SETTING_LIMITS.NAME_MAX),
      nameKana: input.nameKana.trim().slice(0, SETTING_LIMITS.NAME_KANA_MAX),
      worldId: input.worldId,
      birthday: input.birthday.trim().slice(0, SETTING_LIMITS.BIRTHDAY_MAX),
      age: input.age.trim().slice(0, SETTING_LIMITS.AGE_MAX),
      gender: input.gender.trim().slice(0, SETTING_LIMITS.GENDER_MAX),
      motif: input.motif.trim().slice(0, SETTING_LIMITS.MOTIF_MAX),
      motifItems: sanitizeMotifItems(input.motifItems),
      mainColors: input.mainColors.slice(0, SETTING_LIMITS.MAIN_COLORS_MAX),
      subColors: input.subColors.slice(0, SETTING_LIMITS.SUB_COLORS_MAX),
      customFields: sanitizeCustomFields(input.customFields),
      updatedAt: now,
    };
    return updatedCard;
  });
  saveCharacters(updated);
  if (activeUserId && updatedCard) {
    const supabase = getSupabaseClient();
    void supabase
      ?.from("characters")
      .upsert(mapCharacterToDbRow(updatedCard, activeUserId))
      .then(({ error }) => {
        if (error) console.error("キャラクター更新同期に失敗:", error);
      });
  }
}

export function deleteCharacterCard(id: string): void {
  saveCharacters(loadCharacters().filter((c) => c.id !== id));
  if (activeUserId) {
    const supabase = getSupabaseClient();
    void supabase
      ?.from("characters")
      .delete()
      .eq("user_id", activeUserId)
      .eq("id", id)
      .then(({ error }) => {
        if (error) console.error("キャラクター削除同期に失敗:", error);
      });
  }
}
