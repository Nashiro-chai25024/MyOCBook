/**
 * AIを使わずに創作の発想を広げるための質問テンプレートとランダムお題生成ヘルパー。
 */
import { DICTIONARY_CONFIG, type DictionaryRow } from "@/data/dictionaries";

export interface PromptTemplate {
  /** カスタム項目の項目名として使われる短いラベル */
  label: string;
  /** ユーザーに投げかける質問文 */
  question: string;
}

export const CHARACTER_PROMPTS: PromptTemplate[] = [
  {
    label: "第一印象とギャップ",
    question: "初対面の印象と、親しくなったときに見せるギャップは何ですか？",
  },
  {
    label: "譲れないこだわり",
    question: "このキャラクターが絶対に譲れない信念やマイルールは何ですか？",
  },
  {
    label: "大切なもの・弱点",
    question: "一番大切にしているもの、または苦手なこと・弱点は何ですか？",
  },
  {
    label: "話し方・口癖",
    question: "普段の話し方、一人称、特徴的な口癖などはありますか？",
  },
  {
    label: "休日の過ごし方",
    question: "予定がない日やひとりの時間は、何をして過ごしていますか？",
  },
  {
    label: "過去の転機",
    question: "今の性格や生き方に大きく影響を与えた過去の出来事はありますか？",
  },
  {
    label: "好きなもの・嫌いなもの",
    question: "好きな食べ物・場所や、逆にどうしても許せないことは何ですか？",
  },
  {
    label: "周囲との関係",
    question: "周りの人からは普段どのように呼ばれたり見られたりしていますか？",
  },
];

export const WORLD_PROMPTS: PromptTemplate[] = [
  {
    label: "世界のルール",
    question: "現実世界と大きく違うルールや特徴は何ですか？",
  },
  {
    label: "暮らし・技術",
    question: "この世界の人々の暮らしを支えている技術や力は何ですか？",
  },
  {
    label: "禁忌・恐れ",
    question: "この世界で禁止されていることや、人々が恐れているものは何ですか？",
  },
  {
    label: "象徴的な場所",
    question: "物語が始まりそうな象徴的な街や風景はどこですか？",
  },
  {
    label: "季節・気候",
    question: "この世界特有の気候、空の色、季節の移り変わりはありますか？",
  },
  {
    label: "歴史・過去の出来事",
    question: "今の世界の形が決まるきっかけになった大きな出来事は何ですか？",
  },
  {
    label: "文化・風習",
    question: "お祭りや挨拶、服装など、この世界ならではの風習はありますか？",
  },
];

export const WORLD_STAGE_OPTIONS: readonly string[] = [
  "現代都市",
  "近未来・サイバー",
  "中世ファンタジー",
  "和風・大正浪漫",
  "スチームパンク",
  "学園・研究都市",
  "海と島国",
  "終末後の廃墟",
  "宇宙・星間航行",
  "異世界・辺境",
];

export const WORLD_ATMOSPHERE_OPTIONS: readonly string[] = [
  "静謐と霧",
  "常夜と星月夜",
  "雪国と氷原",
  "陽だまりと草原",
  "潮風と夕凪",
  "雨が降り続く街",
  "四季が巡らない世界",
  "砂漠と遺跡",
  "重厚で厳かな空気",
  "幻想的で儚い光",
];

export const WORLD_RULE_OPTIONS: readonly string[] = [
  "魔法と契約",
  "科学と監視社会",
  "信仰と禁忌",
  "記憶や感情が対価になる",
  "言葉や歌に力が宿る",
  "昼と夜で世界の姿が変わる",
  "階級と紋章の制度",
  "人と精霊・異形の共存",
  "時間が不均一に流れる",
  "夢と現実の境界が曖昧",
];

function pickOne<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export interface RandomSeedBundle {
  color: DictionaryRow;
  motifCategoryLabel: string;
  motif: DictionaryRow;
  prompt: PromptTemplate;
}

export interface WorldSeedBundle {
  color: DictionaryRow;
  stage: string;
  atmosphere: string;
  rule: string;
  prompt: PromptTemplate;
}

/**
 * 色・モチーフ（花/石/星）・質問を1セットにしてランダムに生成します。
 */
export function generateRandomSeedBundle(
  targetType: "character" | "world"
): RandomSeedBundle {
  const color = pickOne(DICTIONARY_CONFIG.color.rows);
  const motifPool = [
    { label: "花", row: pickOne(DICTIONARY_CONFIG.flower.rows) },
    { label: "石", row: pickOne(DICTIONARY_CONFIG.stone.rows) },
    { label: "星", row: pickOne(DICTIONARY_CONFIG.constellation.rows) },
  ];
  const pickedMotif = pickOne(motifPool);
  const prompt = pickOne(
    targetType === "character" ? CHARACTER_PROMPTS : WORLD_PROMPTS
  );
  return {
    color,
    motifCategoryLabel: pickedMotif.label,
    motif: pickedMotif.row,
    prompt,
  };
}

/**
 * 世界観用の要素（舞台・雰囲気・ルール・色・質問）をランダムに1セット生成します。
 */
export function generateWorldSeedBundle(): WorldSeedBundle {
  return {
    color: pickOne(DICTIONARY_CONFIG.color.rows),
    stage: pickOne(WORLD_STAGE_OPTIONS),
    atmosphere: pickOne(WORLD_ATMOSPHERE_OPTIONS),
    rule: pickOne(WORLD_RULE_OPTIONS),
    prompt: pickOne(WORLD_PROMPTS),
  };
}
