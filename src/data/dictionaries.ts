/**
 * アプリ内蔵の辞書データ定義（花・石・星・色・アイデア）。
 * 一般的な事実や単語レベルの知識のみを収録し、随時追加・更新しやすい構造にしています。
 */

export type CategoryKey =
  | "flower"
  | "stone"
  | "constellation"
  | "color"
  | "idea";

export interface DictionaryRow {
  col1: string;
  col2: string;
  col3: string;
  colorHex?: string;
  colorHexes?: string[];
  group?: string;
}

export interface CategoryConfig {
  title: string;
  headers: [string, string, string];
  filters?: string[];
  rows: DictionaryRow[];
}

export const DICTIONARY_CONFIG: Record<CategoryKey, CategoryConfig> = {
  flower: {
    title: "辞書 - 花",
    headers: ["花の名前", "色", "花言葉"],
    rows: [
      { col1: "スノードロップ", col2: "白", col3: "希望 / 慰め", colorHexes: ["#f5f5f5"] },
      { col1: "スイセン", col2: "白・黄", col3: "自己愛 / 神秘 / 尊敬", colorHexes: ["#f5f5f5", "#f4e87c"] },
      { col1: "ウメ", col2: "紅・白", col3: "高潔 / 忍耐 / 忠実", colorHexes: ["#d94e67", "#f5f5f5"] },
      { col1: "スミレ", col2: "紫・白", col3: "謙虚 / 誠実 / 小さな幸せ", colorHexes: ["#7058a3", "#f5f5f5"] },
      { col1: "サクラ", col2: "淡紅", col3: "精神美 / 優美な女性", colorHexes: ["#f4c2c2"] },
      { col1: "チューリップ", col2: "赤・黄・白", col3: "思いやり / 博愛", colorHexes: ["#e85a4f", "#f4e87c", "#f5f5f5"] },
      { col1: "ネモフィラ", col2: "青", col3: "可憐 / どこでも成功", colorHexes: ["#6ea8fe"] },
      { col1: "スズラン", col2: "白", col3: "純粋 / 再び幸せが訪れる", colorHexes: ["#f7f7f7"] },
      { col1: "フジ", col2: "紫・白", col3: "優しさ / 歓迎 / 決して離れない", colorHexes: ["#9b8bc2", "#f5f5f5"] },
      { col1: "バラ（赤）", col2: "赤", col3: "愛情 / 美 / 情熱", colorHexes: ["#c9171e"] },
      { col1: "バラ（白）", col2: "白", col3: "純潔 / 深い尊敬", colorHexes: ["#fafafa"] },
      { col1: "バラ（青）", col2: "青", col3: "夢かなう / 奇跡 / 神の祝福", colorHexes: ["#3a6ea5"] },
      { col1: "アネモネ", col2: "赤・紫・白", col3: "はかない恋 / 期待", colorHexes: ["#c94a5a", "#7058a3", "#f5f5f5"] },
      { col1: "アジサイ", col2: "青・紫・白", col3: "移り気 / 辛抱強い愛 / 家族団らん", colorHexes: ["#6ea8fe", "#967bb6", "#f5f5f5"] },
      { col1: "ユリ（白）", col2: "白", col3: "純粋 / 無垢 / 威厳", colorHexes: ["#f8f9fa"] },
      { col1: "ラベンダー", col2: "紫", col3: "沈黙 / 期待 / 清潔", colorHexes: ["#967bb6"] },
      { col1: "ヒマワリ", col2: "黄", col3: "憧れ / 情熱 / あなただけを見つめる", colorHexes: ["#e6b422"] },
      { col1: "アサガオ", col2: "青・紫・紅", col3: "愛情 / 結束 / はかない恋", colorHexes: ["#4d648d", "#7058a3", "#d94e67"] },
      { col1: "キキョウ", col2: "青紫・白", col3: "永遠の愛 / 誠実 / 気品", colorHexes: ["#5654a2", "#f5f5f5"] },
      { col1: "コスモス", col2: "桃・白・赤", col3: "調和 / 謙虚 / 乙女の純潔", colorHexes: ["#e88ca5", "#f5f5f5", "#c9171e"] },
      { col1: "ヒガンバナ", col2: "赤・白", col3: "情熱 / 独立 / 再会 / あきらめ", colorHexes: ["#c9171e", "#f5f5f5"] },
      { col1: "キンモクセイ", col2: "橙", col3: "謙虚 / 気高い人 / 真実", colorHexes: ["#eb7a34"] },
      { col1: "ダリア", col2: "赤・白・黄", col3: "華麗 / 優雅 / 気品", colorHexes: ["#b7282e", "#f5f5f5", "#f4e87c"] },
      { col1: "ツバキ", col2: "赤・白", col3: "控えめな優しさ / 誇り", colorHexes: ["#b7282e", "#f5f5f5"] },
      { col1: "シクラメン", col2: "紅・白・桃", col3: "遠慮 / 気後れ / 内気", colorHexes: ["#d93b65", "#f5f5f5", "#f4c2c2"] },
    ],
  },
  stone: {
    title: "辞書 - 石",
    headers: ["石の名前", "誕生月・分類", "石言葉・意味"],
    rows: [
      { col1: "ガーネット", col2: "1月", col3: "真実 / 友愛 / 忠実 / 情熱", colorHex: "#7b1c26" },
      { col1: "アメジスト", col2: "2月", col3: "誠実 / 心の平和 / 高貴", colorHex: "#7a4988" },
      { col1: "アクアマリン", col2: "3月", col3: "沈着 / 勇敢 / 聡明", colorHex: "#7ec8e3" },
      { col1: "サンゴ（コーラル）", col2: "3月", col3: "長寿 / 幸福 / 聡明", colorHex: "#e86f5c" },
      { col1: "ダイヤモンド", col2: "4月", col3: "清浄無垢 / 永遠の絆 / 不屈", colorHex: "#e8ecef" },
      { col1: "モルガナイト", col2: "4月", col3: "愛情 / 清純 / 優美", colorHex: "#f2c1c8" },
      { col1: "エメラルド", col2: "5月", col3: "幸運 / 幸福 / 希望", colorHex: "#2e8b57" },
      { col1: "ヒスイ（ジェイド）", col2: "5月", col3: "長寿 / 安定 / 知恵", colorHex: "#388e5a" },
      { col1: "パール（真珠）", col2: "6月", col3: "健康 / 純粋 / 長寿 / 富", colorHex: "#f0eee9" },
      { col1: "ムーンストーン", col2: "6月", col3: "健康 / 幸運 / 恋の予感", colorHex: "#dce2eb" },
      { col1: "ルビー", col2: "7月", col3: "情熱 / 仁愛 / 威厳", colorHex: "#9b111e" },
      { col1: "ペリドット", col2: "8月", col3: "夫婦の愛 / 平和 / 希望", colorHex: "#8db600" },
      { col1: "サファイア", col2: "9月", col3: "慈愛 / 誠実 / 徳望", colorHex: "#1d4e89" },
      { col1: "オパール", col2: "10月", col3: "希望 / 無邪気 / 潔白", colorHex: "#e6ebe8" },
      { col1: "トルマリン", col2: "10月", col3: "希望 / 潔白 / 寛大", colorHex: "#d65d7a" },
      { col1: "トパーズ", col2: "11月", col3: "友情 / 希望 / 潔白", colorHex: "#e5a93c" },
      { col1: "シトリン", col2: "11月", col3: "繁栄 / 希望 / 友愛", colorHex: "#e49b0f" },
      { col1: "ターコイズ", col2: "12月", col3: "成功 / 繁栄 / 旅の安全", colorHex: "#30a5a5" },
      { col1: "ラピスラズリ", col2: "12月", col3: "成功の保証 / 真実 / 健康", colorHex: "#26499d" },
      { col1: "タンザナイト", col2: "12月", col3: "高貴 / 冷静 / 誇り高い人", colorHex: "#4b55a2" },
      { col1: "オニキス", col2: "鉱物", col3: "厄除け / 成功 / 忍耐", colorHex: "#232323" },
      { col1: "フローライト", col2: "鉱物", col3: "知性 / 集中力 / 自由", colorHex: "#5d9b84" },
    ],
  },
  constellation: {
    title: "辞書 - 星",
    headers: ["星座・星", "時期・分類", "キーワード・特徴"],
    filters: ["黄道12星座", "1等星・主要星", "88星座"],
    rows: [
      // 黄道12星座
      { col1: "おひつじ座", col2: "黄道12星座 (3/21-4/19)", col3: "火 / 開拓 / 行動力 / 直感", group: "黄道12星座" },
      { col1: "おうし座", col2: "黄道12星座 (4/20-5/20)", col3: "地 / 安定 / 感覚 / 忍耐", group: "黄道12星座" },
      { col1: "ふたご座", col2: "黄道12星座 (5/21-6/21)", col3: "風 / 知性 / 二面性 / 好奇心", group: "黄道12星座" },
      { col1: "かに座", col2: "黄道12星座 (6/22-7/22)", col3: "水 / 繊細 / 保護 / 感受性", group: "黄道12星座" },
      { col1: "しし座", col2: "黄道12星座 (7/23-8/22)", col3: "火 / 誇り / 表現力 / 中心", group: "黄道12星座" },
      { col1: "おとめ座", col2: "黄道12星座 (8/23-9/22)", col3: "地 / 分析 / 誠実 / 秩序", group: "黄道12星座" },
      { col1: "てんびん座", col2: "黄道12星座 (9/23-10/23)", col3: "風 / 調和 / 均衡 / 美意識", group: "黄道12星座" },
      { col1: "さそり座", col2: "黄道12星座 (10/24-11/22)", col3: "水 / 探求 / 情念 / 集中", group: "黄道12星座" },
      { col1: "いて座", col2: "黄道12星座 (11/23-12/21)", col3: "火 / 自由 / 冒険 / 理想", group: "黄道12星座" },
      { col1: "やぎ座", col2: "黄道12星座 (12/22-1/19)", col3: "地 / 堅実 / 責任 / 達成", group: "黄道12星座" },
      { col1: "みずがめ座", col2: "黄道12星座 (1/20-2/18)", col3: "風 / 独創 / 革新 / 博愛", group: "黄道12星座" },
      { col1: "うお座", col2: "黄道12星座 (2/19-3/20)", col3: "水 / 共感 / 幻想 / 包容", group: "黄道12星座" },

      // 全天21個の1等星 + カストル
      { col1: "シリウス", col2: "1等星 / おおいぬ座", col3: "全天で最も明るい恒星 / 青白 / 冬の大三角", group: "1等星・主要星" },
      { col1: "カノープス", col2: "1等星 / りゅうこつ座", col3: "全天で2番目に明るい星 / 南極老人星", group: "1等星・主要星" },
      { col1: "リギル・ケンタウルス", col2: "1等星 / ケンタウルス座", col3: "太陽系に最も近い恒星系（アルファ星）", group: "1等星・主要星" },
      { col1: "アークトゥルス（アルクトゥルス）", col2: "1等星 / うしかい座", col3: "オレンジ色 / 春の大三角 / 熊の番人", group: "1等星・主要星" },
      { col1: "ベガ", col2: "1等星 / こと座", col3: "青白 / 織姫星 / 夏の大三角", group: "1等星・主要星" },
      { col1: "カペラ", col2: "1等星 / ぎょしゃ座", col3: "黄金色 / 冬のダイヤモンド / 子ヤギ", group: "1等星・主要星" },
      { col1: "リゲル", col2: "1等星 / オリオン座", col3: "青白い超巨星 / 巨人の左足", group: "1等星・主要星" },
      { col1: "プロキオン", col2: "1等星 / こいぬ座", col3: "黄白 / 冬の大三角 / 犬に先立つ者", group: "1等星・主要星" },
      { col1: "ベテルギウス", col2: "1等星 / オリオン座", col3: "赤色超巨星 / 冬の大三角 / 巨人の右肩", group: "1等星・主要星" },
      { col1: "アケルナル", col2: "1等星 / エリダヌス座", col3: "青白 / 川の果て", group: "1等星・主要星" },
      { col1: "ハダル（アゲナ）", col2: "1等星 / ケンタウルス座", col3: "青白 / ケンタウルス座β星", group: "1等星・主要星" },
      { col1: "アルタイル", col2: "1等星 / わし座", col3: "白 / 彦星 / 飛翔する鷲", group: "1等星・主要星" },
      { col1: "アクルックス", col2: "1等星 / みなみじゅうじ座", col3: "南十字星の最南端", group: "1等星・主要星" },
      { col1: "アルデバラン", col2: "1等星 / おうし座", col3: "橙赤色 / 後に続く者 / 牡牛の目", group: "1等星・主要星" },
      { col1: "スピカ", col2: "1等星 / おとめ座", col3: "青白 / 真珠星 / 麦の穂", group: "1等星・主要星" },
      { col1: "アンタレス", col2: "1等星 / さそり座", col3: "赤色超巨星 / 火星に対抗する者 / 蠍の心臓", group: "1等星・主要星" },
      { col1: "ポルックス", col2: "1等星 / ふたご座", col3: "橙色 / 双子の弟（不死）", group: "1等星・主要星" },
      { col1: "カストル", col2: "主要星 / ふたご座", col3: "青白 / 六重連星 / 双子の兄", group: "1等星・主要星" },
      { col1: "フォーマルハウト", col2: "1等星 / みなみのうお座", col3: "白 / 秋のひとつ星 / 魚の口", group: "1等星・主要星" },
      { col1: "デネブ", col2: "1等星 / はくちょう座", col3: "白色超巨星 / 夏の大三角 / 尾", group: "1等星・主要星" },
      { col1: "ミモザ（ベクルックス）", col2: "1等星 / みなみじゅうじ座", col3: "青白 / 南十字星β星", group: "1等星・主要星" },
      { col1: "レグルス", col2: "1等星 / しし座", col3: "青白 / 小さき王 / 獅子の心臓", group: "1等星・主要星" },

      // その他88星座（あいうえお順・76星座）
      { col1: "アンドロメダ座", col2: "88星座（秋）", col3: "鎖につながれた王女 / 銀河", group: "88星座" },
      { col1: "いっかくじゅう座", col2: "88星座（冬）", col3: "一角獣 / ユニコーン", group: "88星座" },
      { col1: "インディアン座", col2: "88星座（南天）", col3: "弓矢を持つ先住民", group: "88星座" },
      { col1: "うお座（※12星座）", col2: "88星座（秋）", col3: "リボンで結ばれた二匹の魚", group: "88星座" },
      { col1: "うさぎ座", col2: "88星座（冬）", col3: "オリオンの足元の兎", group: "88星座" },
      { col1: "うしかい座", col2: "88星座（春）", col3: "アークトゥルスを含む星座", group: "88星座" },
      { col1: "うみへび座", col2: "88星座（春）", col3: "全天で最も広い星座", group: "88星座" },
      { col1: "エリダヌス座", col2: "88星座（冬）", col3: "神話の大河", group: "88星座" },
      { col1: "おおいぬ座", col2: "88星座（冬）", col3: "シリウス / 猟犬", group: "88星座" },
      { col1: "おおかみ座", col2: "88星座（夏）", col3: "南天の狼", group: "88星座" },
      { col1: "おおぐま座", col2: "88星座（春）", col3: "北斗七星を含む星座", group: "88星座" },
      { col1: "おとめ座（※12星座）", col2: "88星座（春）", col3: "スピカ / 女神アストレア", group: "88星座" },
      { col1: "おひつじ座（※12星座）", col2: "88星座（秋）", col3: "金色の毛皮の羊", group: "88星座" },
      { col1: "オリオン座", col2: "88星座（冬）", col3: "冬の代表星座 / 狩人", group: "88星座" },
      { col1: "がか座", col2: "88星座（南天）", col3: "画家のイーゼル", group: "88星座" },
      { col1: "カシオペヤ座", col2: "88星座（秋）", col3: "W字型 / 王妃", group: "88星座" },
      { col1: "かじき座", col2: "88星座（南天）", col3: "大マゼラン雲", group: "88星座" },
      { col1: "かに座（※12星座）", col2: "88星座（春）", col3: "プレセペ星団", group: "88星座" },
      { col1: "かみのけ座", col2: "88星座（春）", col3: "王妃ベレニケの髪", group: "88星座" },
      { col1: "カメレオン座", col2: "88星座（南天）", col3: "天の南極近くの小星座", group: "88星座" },
      { col1: "からす座", col2: "88星座（春）", col3: "アポロンの使いの鴉", group: "88星座" },
      { col1: "かんむり座", col2: "88星座（夏）", col3: "アリアドネの冠", group: "88星座" },
      { col1: "きょしちょう座", col2: "88星座（南天）", col3: "オオハシ / 小マゼラン雲", group: "88星座" },
      { col1: "ぎょしゃ座", col2: "88星座（冬）", col3: "カペラ / 戦車の御者", group: "88星座" },
      { col1: "きりん座", col2: "88星座（冬）", col3: "北天の淡い星座", group: "88星座" },
      { col1: "くじゃく座", col2: "88星座（南天）", col3: "ヘラの聖鳥・孔雀", group: "88星座" },
      { col1: "くじら座", col2: "88星座（秋）", col3: "海の怪物ティアマト・ケートス", group: "88星座" },
      { col1: "ケフェウス座", col2: "88星座（秋）", col3: "エチオピアの王 / 家の形", group: "88星座" },
      { col1: "ケンタウルス座", col2: "88星座（春）", col3: "賢者ケイロン", group: "88星座" },
      { col1: "けんびきょう座", col2: "88星座（秋）", col3: "科学器具の星座", group: "88星座" },
      { col1: "こいぬ座", col2: "88星座（冬）", col3: "プロキオン", group: "88星座" },
      { col1: "こうま座", col2: "88星座（秋）", col3: "全天で2番目に小さい星座", group: "88星座" },
      { col1: "こぎつね座", col2: "88星座（夏）", col3: "あれい状星雲", group: "88星座" },
      { col1: "こぐま座", col2: "88星座（北天）", col3: "北極星（ポラリス）", group: "88星座" },
      { col1: "こじし座", col2: "88星座（春）", col3: "しし座の北の小獅子", group: "88星座" },
      { col1: "コップ座", col2: "88星座（春）", col3: "アポロンの杯", group: "88星座" },
      { col1: "こと座", col2: "88星座（夏）", col3: "ベガ / オルフェウスの竪琴", group: "88星座" },
      { col1: "コンパス座", col2: "88星座（南天）", col3: "製図用のコンパス", group: "88星座" },
      { col1: "さいだん座", col2: "88星座（夏）", col3: "神々の誓いの祭壇", group: "88星座" },
      { col1: "さそり座（※12星座）", col2: "88星座（夏）", col3: "アンタレス / 狩人を倒した蠍", group: "88星座" },
      { col1: "さんかく座", col2: "88星座（秋）", col3: "さんかく座銀河", group: "88星座" },
      { col1: "しし座（※12星座）", col2: "88星座（春）", col3: "レグルス / ネメアの獅子", group: "88星座" },
      { col1: "じょうぎ座", col2: "88星座（夏）", col3: "天の川沿いの小星座", group: "88星座" },
      { col1: "たて座", col2: "88星座（夏）", col3: "ソビエスキの盾", group: "88星座" },
      { col1: "ちょうこくぐ座", col2: "88星座（冬）", col3: "彫刻家のノミ", group: "88星座" },
      { col1: "ちょうこくしつ座", col2: "88星座（秋）", col3: "彫刻家のアトリエ", group: "88星座" },
      { col1: "つる座", col2: "88星座（秋）", col3: "南天の鶴", group: "88星座" },
      { col1: "テーブルさん座", col2: "88星座（南天）", col3: "実在の山が由来の唯一の星座", group: "88星座" },
      { col1: "てんびん座（※12星座）", col2: "88星座（春）", col3: "正義の女神の天秤", group: "88星座" },
      { col1: "とかげ座", col2: "88星座（秋）", col3: "カシオペヤの隣のトカゲ", group: "88星座" },
      { col1: "とけい座", col2: "88星座（冬）", col3: "振り子時計", group: "88星座" },
      { col1: "とびうお座", col2: "88星座（南天）", col3: "南天の飛魚", group: "88星座" },
      { col1: "とも座", col2: "88星座（冬）", col3: "アルゴ船の船尾", group: "88星座" },
      { col1: "はえ座", col2: "88星座（南天）", col3: "南十字星の南", group: "88星座" },
      { col1: "はくちょう座", col2: "88星座（夏）", col3: "デネブ / 北十字", group: "88星座" },
      { col1: "はちぶんぎ座", col2: "88星座（南天）", col3: "天の南極を含む星座", group: "88星座" },
      { col1: "はと座", col2: "88星座（冬）", col3: "ノアの箱舟の鳩", group: "88星座" },
      { col1: "ふうちょう座", col2: "88星座（南天）", col3: "極楽鳥", group: "88星座" },
      { col1: "ふたご座（※12星座）", col2: "88星座（冬）", col3: "カストルとポルックス", group: "88星座" },
      { col1: "ペガスス座", col2: "88星座（秋）", col3: "秋の四辺形 / 天馬", group: "88星座" },
      { col1: "へび座", col2: "88星座（夏）", col3: "頭部と尾部に分かれた唯一の星座", group: "88星座" },
      { col1: "へびつかい座", col2: "88星座（夏）", col3: "医術の神アスクレピオス", group: "88星座" },
      { col1: "ヘルクレス座", col2: "88星座（夏）", col3: "英雄ヘラクレス", group: "88星座" },
      { col1: "ペルセウス座", col2: "88星座（秋）", col3: "流星群 / メドゥーサを倒した英雄", group: "88星座" },
      { col1: "ほ座", col2: "88星座（春）", col3: "アルゴ船の帆", group: "88星座" },
      { col1: "ぼうえんきょう座", col2: "88星座（夏）", col3: "天体望遠鏡", group: "88星座" },
      { col1: "ほうおう座", col2: "88星座（秋）", col3: "不死鳥フェニックス", group: "88星座" },
      { col1: "ポンプ座", col2: "88星座（春）", col3: "排気ポンプ", group: "88星座" },
      { col1: "みずがめ座（※12星座）", col2: "88星座（秋）", col3: "美少年ガニュメデス", group: "88星座" },
      { col1: "みずへび座", col2: "88星座（南天）", col3: "南天の小さな水蛇", group: "88星座" },
      { col1: "みなみじゅうじ座", col2: "88星座（南天）", col3: "全天で最も小さい星座 / 南十字星", group: "88星座" },
      { col1: "みなみのうお座", col2: "88星座（秋）", col3: "フォーマルハウト", group: "88星座" },
      { col1: "みなみのかんむり座", col2: "88星座（夏）", col3: "いて座の足元の冠", group: "88星座" },
      { col1: "みなみのさんかく座", col2: "88星座（南天）", col3: "二等星・三等星の正三角形", group: "88星座" },
      { col1: "や座", col2: "88星座（夏）", col3: "全天で3番目に小さい星座", group: "88星座" },
      { col1: "やぎ座（※12星座）", col2: "88星座（秋）", col3: "下半身が魚の牧神パーン", group: "88星座" },
      { col1: "やまねこ座", col2: "88星座（冬）", col3: "山猫の目", group: "88星座" },
      { col1: "らしんばん座", col2: "88星座（春）", col3: "アルゴ船の羅針盤", group: "88星座" },
      { col1: "りゅう座", col2: "88星座（夏）", col3: "黄金の林檎を守る竜", group: "88星座" },
      { col1: "りゅうこつ座", col2: "88星座（冬）", col3: "カノープス / アルゴ船の竜骨", group: "88星座" },
      { col1: "りょうけん座", col2: "88星座（春）", col3: "うしかい座の連れる猟犬", group: "88星座" },
      { col1: "レチクル座", col2: "88星座（南天）", col3: "望遠鏡の十字線", group: "88星座" },
      { col1: "ろ座", col2: "88星座（秋）", col3: "化学の実験炉", group: "88星座" },
      { col1: "ろくぶんぎ座", col2: "88星座（春）", col3: "天文観測用の六分儀", group: "88星座" },
      { col1: "わし座", col2: "88星座（夏）", col3: "アルタイル / ゼウスの鷲", group: "88星座" },
      { col1: "いて座（※12星座）", col2: "88星座（夏）", col3: "南斗六星 / ケンタウルス", group: "88星座" },
      { col1: "おうし座（※12星座）", col2: "88星座（冬）", col3: "アルデバラン / すばる", group: "88星座" },
    ],
  },
  color: {
    title: "辞書 - 色",
    headers: ["色の名前", "コード", "イメージ・分類"],
    filters: ["赤", "黄・橙", "緑", "青", "紫", "茶", "白・灰・黒"],
    rows: [
      // 赤系
      { col1: "茜色（あかねいろ）", col2: "#b7282e", col3: "和名 / 夕暮れのような深い赤", colorHex: "#b7282e", group: "赤" },
      { col1: "緋色（ひいろ）", col2: "#d3381c", col3: "和名 / 鮮やかで強い赤", colorHex: "#d3381c", group: "赤" },
      { col1: "朱色（しゅいろ）", col2: "#eb6101", col3: "和名 / 鳥居のような黄みの赤", colorHex: "#eb6101", group: "赤" },
      { col1: "紅梅色（こうばいいろ）", col2: "#e16b8c", col3: "和名 / 梅の花のような濃い桃", colorHex: "#e16b8c", group: "赤" },
      { col1: "桜色（さくらいろ）", col2: "#fef4f4", col3: "和名 / 淡くやさしい桃色", colorHex: "#fef4f4", group: "赤" },
      { col1: "桃色（ももいろ）", col2: "#f09199", col3: "和名 / 明るく愛らしいピンク", colorHex: "#f09199", group: "赤" },
      { col1: "珊瑚色（さんごいろ）", col2: "#f5b1aa", col3: "和名 / あたたかい淡紅", colorHex: "#f5b1aa", group: "赤" },
      { col1: "撫子色（なでしこいろ）", col2: "#eebbcb", col3: "和名 / 凛とした薄紅", colorHex: "#eebbcb", group: "赤" },
      { col1: "臙脂色（えんじいろ）", col2: "#b94047", col3: "和名 / 落ち着きのある暗い赤", colorHex: "#b94047", group: "赤" },
      { col1: "蘇芳（すおう）", col2: "#9e3d3f", col3: "和名 / 黒みを帯びた深い紅", colorHex: "#9e3d3f", group: "赤" },
      { col1: "Crimson / クリムゾン", col2: "#dc143c", col3: "英名 / 深紅・鮮血の赤", colorHex: "#dc143c", group: "赤" },
      { col1: "Scarlet / スカーレット", col2: "#ff2400", col3: "英名 / 炎のような緋色", colorHex: "#ff2400", group: "赤" },
      { col1: "Vermilion / バーミリオン", col2: "#e34234", col3: "英名 / 鮮やかな朱色", colorHex: "#e34234", group: "赤" },
      { col1: "Carmine / カーマイン", col2: "#960018", col3: "英名 / 濃い洋紅色", colorHex: "#960018", group: "赤" },
      { col1: "Burgundy / バーガンディ", col2: "#800020", col3: "英名 / ワインレッド寄りの暗赤", colorHex: "#800020", group: "赤" },
      { col1: "Coral / コーラル", col2: "#ff7f50", col3: "英名 / 明るい珊瑚色", colorHex: "#ff7f50", group: "赤" },

      // 黄・橙系
      { col1: "山吹色（やまぶきいろ）", col2: "#f8b500", col3: "和名 / 鮮やかな黄金寄りの黄", colorHex: "#f8b500", group: "黄・橙" },
      { col1: "鬱金色（うこんいろ）", col2: "#fabf14", col3: "和名 / 明るく温かな黄色", colorHex: "#fabf14", group: "黄・橙" },
      { col1: "菜の花色（なのはないろ）", col2: "#ffec47", col3: "和名 / 春を思わせる明るい黄", colorHex: "#ffec47", group: "黄・橙" },
      { col1: "蒲公英色（たんぽぽいろ）", col2: "#ffd900", col3: "和名 / 鮮やかな純黄", colorHex: "#ffd900", group: "黄・橙" },
      { col1: "刈安色（かりやすいろ）", col2: "#f5e56b", col3: "和名 / さわやかな淡い黄", colorHex: "#f5e56b", group: "黄・橙" },
      { col1: "蜜柑色（みかんいろ）", col2: "#f08300", col3: "和名 / 元気なオレンジ", colorHex: "#f08300", group: "黄・橙" },
      { col1: "杏色（あんずいろ）", col2: "#f7b977", col3: "和名 / やわらかい淡橙", colorHex: "#f7b977", group: "黄・橙" },
      { col1: "黄金（こがね）", col2: "#e6b422", col3: "和名 / 重厚な金色", colorHex: "#e6b422", group: "黄・橙" },
      { col1: "Amber / アンバー", col2: "#ffbf00", col3: "英名 / 琥珀色・温かな黄金", colorHex: "#ffbf00", group: "黄・橙" },
      { col1: "Marigold / マリーゴールド", col2: "#eaa221", col3: "英名 / 濃い黄橙", colorHex: "#eaa221", group: "黄・橙" },
      { col1: "Champagne / シャンパン", col2: "#f7e7ce", col3: "英名 / 上品な淡い金色", colorHex: "#f7e7ce", group: "黄・橙" },
      { col1: "Apricot / アプリコット", col2: "#fbceb1", col3: "英名 / 優しい杏色", colorHex: "#fbceb1", group: "黄・橙" },

      // 緑系
      { col1: "若草色（わかくさいろ）", col2: "#c3d825", col3: "和名 / 新芽のような黄緑", colorHex: "#c3d825", group: "緑" },
      { col1: "萌黄（もえぎ）", col2: "#aacf53", col3: "和名 / 瑞々しい若葉の色", colorHex: "#aacf53", group: "緑" },
      { col1: "抹茶色（まっちゃいろ）", col2: "#c5c56a", col3: "和名 / 落ち着いた渋い黄緑", colorHex: "#c5c56a", group: "緑" },
      { col1: "鶯色（うぐいすいろ）", col2: "#928c36", col3: "和名 / くすんだ緑茶色", colorHex: "#928c36", group: "緑" },
      { col1: "翡翠色（ひすいいろ）", col2: "#38b48b", col3: "和名 / 澄んだ青緑", colorHex: "#38b48b", group: "緑" },
      { col1: "青竹色（あおたけいろ）", col2: "#7ebeab", col3: "和名 / さわやかな淡い青緑", colorHex: "#7ebeab", group: "緑" },
      { col1: "常盤色（ときわいろ）", col2: "#007b43", col3: "和名 / 深い常緑の緑", colorHex: "#007b43", group: "緑" },
      { col1: "深緑（ふかみどり）", col2: "#00552e", col3: "和名 / 静かな森の濃緑", colorHex: "#00552e", group: "緑" },
      { col1: "松葉色（まつばいろ）", col2: "#839b5c", col3: "和名 / 落ち着いた灰みの緑", colorHex: "#839b5c", group: "緑" },
      { col1: "Emerald / エメラルド", col2: "#50c878", col3: "英名 / 宝石のような澄んだ緑", colorHex: "#50c878", group: "緑" },
      { col1: "Mint / ミント", col2: "#98ff98", col3: "英名 / 爽やかな薄荷色", colorHex: "#98ff98", group: "緑" },
      { col1: "Olive / オリーブ", col2: "#808000", col3: "英名 / くすんだ深い黄緑", colorHex: "#808000", group: "緑" },
      { col1: "Sage / セージ", col2: "#9caf88", col3: "英名 / 灰みがかった優しい緑", colorHex: "#9caf88", group: "緑" },
      { col1: "Viridian / ビリジアン", col2: "#40826d", col3: "英名 / 深い青緑", colorHex: "#40826d", group: "緑" },

      // 青系
      { col1: "浅葱色（あさぎいろ）", col2: "#00a3af", col3: "和名 / 澄んだ青緑", colorHex: "#00a3af", group: "青" },
      { col1: "新橋色（しんばしいろ）", col2: "#59b9c6", col3: "和名 / 明るい青緑", colorHex: "#59b9c6", group: "青" },
      { col1: "水色（みずいろ）", col2: "#bce2e8", col3: "和名 / 澄みきった淡い青", colorHex: "#bce2e8", group: "青" },
      { col1: "空色（そらいろ）", col2: "#a0d8ef", col3: "和名 / 晴天の明るい青", colorHex: "#a0d8ef", group: "青" },
      { col1: "勿忘草色（わすれなぐさいろ）", col2: "#89c3eb", col3: "和名 / 儚く澄んだ青", colorHex: "#89c3eb", group: "青" },
      { col1: "露草色（つゆくさいろ）", col2: "#38a1db", col3: "和名 / 朝露のように澄んだ青", colorHex: "#38a1db", group: "青" },
      { col1: "群青色（ぐんじょういろ）", col2: "#4c6cb3", col3: "和名 / 紫みを帯びた鮮やかな青", colorHex: "#4c6cb3", group: "青" },
      { col1: "瑠璃色（るりいろ）", col2: "#1e50a2", col3: "和名 / ラピスラズリの深い青", colorHex: "#1e50a2", group: "青" },
      { col1: "藍色（あいいろ）", col2: "#165e83", col3: "和名 / 落ち着いた深い青", colorHex: "#165e83", group: "青" },
      { col1: "紺色（こんいろ）", col2: "#223a70", col3: "和名 / 最も濃い伝統的な青", colorHex: "#223a70", group: "青" },
      { col1: "鉄紺（てつこん）", col2: "#17184b", col3: "和名 / 黒に近い重厚な紺", colorHex: "#17184b", group: "青" },
      { col1: "Cerulean / セルリアン", col2: "#007ba7", col3: "英名 / 深い空色", colorHex: "#007ba7", group: "青" },
      { col1: "Cobalt / コバルト", col2: "#0047ab", col3: "英名 / 鮮やかで強い青", colorHex: "#0047ab", group: "青" },
      { col1: "Cyan / シアン", col2: "#00a0e9", col3: "英名 / 明るく澄んだ青緑", colorHex: "#00a0e9", group: "青" },
      { col1: "Turquoise / ターコイズ", col2: "#40e0d0", col3: "英名 / 鮮やかなトルコ石色", colorHex: "#40e0d0", group: "青" },
      { col1: "Navy / ネイビー", col2: "#000080", col3: "英名 / 濃紺", colorHex: "#000080", group: "青" },
      { col1: "Midnight Blue / ミッドナイトブルー", col2: "#191970", col3: "英名 / 真夜中の暗い青", colorHex: "#191970", group: "青" },

      // 紫系
      { col1: "藤色（ふじいろ）", col2: "#bbbcde", col3: "和名 / 淡く上品な青紫", colorHex: "#bbbcde", group: "紫" },
      { col1: "薄紫（うすむらさき）", col2: "#c4a3bf", col3: "和名 / やわらかな淡紫", colorHex: "#c4a3bf", group: "紫" },
      { col1: "桔梗色（ききょういろ）", col2: "#5654a2", col3: "和名 / 凛とした青紫", colorHex: "#5654a2", group: "紫" },
      { col1: "菫色（すみれいろ）", col2: "#7058a3", col3: "和名 / 落ち着いた紫", colorHex: "#7058a3", group: "紫" },
      { col1: "菖蒲色（あやめいろ）", col2: "#cc7eb1", col3: "和名 / 華やかな赤紫", colorHex: "#cc7eb1", group: "紫" },
      { col1: "牡丹色（ぼたんいろ）", col2: "#e7609e", col3: "和名 / 鮮やかな赤紫", colorHex: "#e7609e", group: "紫" },
      { col1: "江戸紫（えどむらさき）", col2: "#745399", col3: "和名 / 粋な青みの紫", colorHex: "#745399", group: "紫" },
      { col1: "紫紺（しこん）", col2: "#460e44", col3: "和名 / 暗く高貴な赤紫", colorHex: "#460e44", group: "紫" },
      { col1: "Lavender / ラベンダー", col2: "#e6e6fa", col3: "英名 / 淡く優しい薄紫", colorHex: "#e6e6fa", group: "紫" },
      { col1: "Lilac / ライラック", col2: "#c8a2c8", col3: "英名 / 淡い赤紫", colorHex: "#c8a2c8", group: "紫" },
      { col1: "Violet / バイオレット", col2: "#8f00ff", col3: "英名 / 鮮やかな青紫", colorHex: "#8f00ff", group: "紫" },
      { col1: "Indigo / インディゴ", col2: "#4b0082", col3: "英名 / 藍・深い青紫", colorHex: "#4b0082", group: "紫" },
      { col1: "Mauve / モーヴ", col2: "#e0b0ff", col3: "英名 / 淡くくすんだ紫", colorHex: "#e0b0ff", group: "紫" },
      { col1: "Plum / プラム", col2: "#8e4585", col3: "英名 / 深みのある赤紫", colorHex: "#8e4585", group: "紫" },

      // 茶系
      { col1: "生成り色（きなりいろ）", col2: "#fbfaf5", col3: "和名 / 自然なオフホワイト", colorHex: "#fbfaf5", group: "茶" },
      { col1: "亜麻色（あまいろ）", col2: "#d6c6af", col3: "和名 / 柔らかなベージュ", colorHex: "#d6c6af", group: "茶" },
      { col1: "胡桃色（くるみいろ）", col2: "#a86f4c", col3: "和名 / やわらかな茶色", colorHex: "#a86f4c", group: "茶" },
      { col1: "琥珀色（こはくいろ）", col2: "#bf783a", col3: "和名 / 透明感のある黄茶", colorHex: "#bf783a", group: "茶" },
      { col1: "煉瓦色（れんがいろ）", col2: "#b55233", col3: "和名 / 赤みのある茶", colorHex: "#b55233", group: "茶" },
      { col1: "栗色（くりいろ）", col2: "#762f07", col3: "和名 / 深みのある赤茶", colorHex: "#762f07", group: "茶" },
      { col1: "焦茶（こげちゃ）", col2: "#6f4b3e", col3: "和名 / 落ち着いた暗い茶", colorHex: "#6f4b3e", group: "茶" },
      { col1: "Sepia / セピア", col2: "#704214", col3: "英名 / 古写真のような暗茶", colorHex: "#704214", group: "茶" },
      { col1: "Camel / キャメル", col2: "#c19a6b", col3: "英名 / 温かな黄茶", colorHex: "#c19a6b", group: "茶" },
      { col1: "Mahogany / マホガニー", col2: "#c04000", col3: "英名 / 赤みの強い木目茶", colorHex: "#c04000", group: "茶" },

      // 白・灰・黒系
      { col1: "白練（しろねり）", col2: "#f3f3f2", col3: "和名 / 少し温かみのある白", colorHex: "#f3f3f2", group: "白・灰・黒" },
      { col1: "卯の花色（うのはないろ）", col2: "#f7fcfe", col3: "和名 / 青みを帯びた清らかな白", colorHex: "#f7fcfe", group: "白・灰・黒" },
      { col1: "銀鼠（ぎんねず）", col2: "#afafb0", col3: "和名 / 明るい銀灰", colorHex: "#afafb0", group: "白・灰・黒" },
      { col1: "利休鼠（りきゅうねず）", col2: "#888e7e", col3: "和名 / 緑みを帯びた上品な灰", colorHex: "#888e7e", group: "白・灰・黒" },
      { col1: "鈍色（にびいろ）", col2: "#727171", col3: "和名 / 落ち着いた濃い灰色", colorHex: "#727171", group: "白・灰・黒" },
      { col1: "墨色（すみいろ）", col2: "#595857", col3: "和名 / 墨を淡くしたような黒灰", colorHex: "#595857", group: "白・灰・黒" },
      { col1: "漆黒（しっこく）", col2: "#0d0015", col3: "和名 / 艶のある深い黒", colorHex: "#0d0015", group: "白・灰・黒" },
      { col1: "Ivory / アイボリー", col2: "#fffff0", col3: "英名 / 象牙色・柔らかい白", colorHex: "#fffff0", group: "白・灰・黒" },
      { col1: "Snow / スノー", col2: "#fffafa", col3: "英名 / 雪のような純白", colorHex: "#fffafa", group: "白・灰・黒" },
      { col1: "Silver / シルバー", col2: "#c0c0c0", col3: "英名 / 銀色・金属的な灰", colorHex: "#c0c0c0", group: "白・灰・黒" },
      { col1: "Slate / スレート", col2: "#708090", col3: "英名 / 青みを帯びた灰", colorHex: "#708090", group: "白・灰・黒" },
      { col1: "Charcoal / チャコール", col2: "#36454f", col3: "英名 / 木炭のような暗い灰", colorHex: "#36454f", group: "白・灰・黒" },
      { col1: "Obsidian / オブシディアン", col2: "#1c1c1e", col3: "英名 / 黒曜石の深い黒", colorHex: "#1c1c1e", group: "白・灰・黒" },
    ],
  },
  idea: {
    title: "辞書 - アイデア",
    headers: ["分類", "数字・語", "読み・綴り"],
    rows: [
      { col1: "ラテン語（数）", col2: "1 〜 5", col3: "unus / duo / tres / quattuor / quinque" },
      { col1: "ラテン語（数）", col2: "6 〜 10", col3: "sex / septem / octo / novem / decem" },
      { col1: "ラテン語（数）", col2: "11 / 12", col3: "undecim / duodecim" },
      { col1: "ギリシャ語（接頭辞）", col2: "1 〜 5", col3: "mono / di / tri / tetra / penta" },
      { col1: "ギリシャ語（接頭辞）", col2: "6 〜 10", col3: "hexa / hepta / octa / ennea / deca" },
      { col1: "ドイツ語（数）", col2: "1 〜 5", col3: "eins / zwei / drei / vier / fünf" },
      { col1: "ドイツ語（数）", col2: "6 〜 10", col3: "sechs / sieben / acht / neun / zehn" },
      { col1: "ドイツ語（数）", col2: "11 / 12", col3: "elf / zwölf" },
      { col1: "フランス語（数）", col2: "1 〜 5", col3: "un / deux / trois / quatre / cinq" },
      { col1: "フランス語（数）", col2: "6 〜 10", col3: "six / sept / huit / neuf / dix" },
      { col1: "フランス語（数）", col2: "11 / 12", col3: "onze / douze" },
      { col1: "イタリア語（数）", col2: "1 〜 5", col3: "uno / due / tre / quattro / cinque" },
      { col1: "イタリア語（数）", col2: "6 〜 10", col3: "sei / sette / otto / nove / dieci" },
      { col1: "スペイン語（数）", col2: "1 〜 5", col3: "uno / dos / tres / cuatro / cinco" },
      { col1: "スペイン語（数）", col2: "6 〜 10", col3: "seis / siete / ocho / nueve / diez" },
      { col1: "古語（数）", col2: "1 〜 5", col3: "ひと / ふた / み / よ / いつ" },
      { col1: "古語（数）", col2: "6 〜 10", col3: "む / なな / や / ここの / とお" },
      { col1: "漢数字（大字）", col2: "1 〜 5", col3: "壱 / 弐 / 参 / 肆 / 伍" },
      { col1: "漢数字（大字）", col2: "6 〜 10", col3: "陸 / 漆 / 捌 / 玖 / 拾" },
    ],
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
