/**
 * アイデア（各言語の数字・語彙・象徴モチーフ）の辞書データ。
 */
import type { DictionaryRow } from "@/data/dictionaryTypes";

export const IDEA_ROWS: DictionaryRow[] = [
  // 数字
  { col1: "ラテン語（数）", col2: "1 〜 5", col3: "unus / duo / tres / quattuor / quinque", group: "数字" },
  { col1: "ラテン語（数）", col2: "6 〜 10", col3: "sex / septem / octo / novem / decem", group: "数字" },
  { col1: "ラテン語（数）", col2: "11 / 12", col3: "undecim / duodecim", group: "数字" },
  { col1: "ギリシャ語（接頭辞）", col2: "1 〜 5", col3: "mono / di / tri / tetra / penta", group: "数字" },
  { col1: "ギリシャ語（接頭辞）", col2: "6 〜 10", col3: "hexa / hepta / octa / ennea / deca", group: "数字" },
  { col1: "ドイツ語（数）", col2: "1 〜 5", col3: "eins / zwei / drei / vier / fünf", group: "数字" },
  { col1: "ドイツ語（数）", col2: "6 〜 10", col3: "sechs / sieben / acht / neun / zehn", group: "数字" },
  { col1: "ドイツ語（数）", col2: "11 / 12", col3: "elf / zwölf", group: "数字" },
  { col1: "フランス語（数）", col2: "1 〜 5", col3: "un / deux / trois / quatre / cinq", group: "数字" },
  { col1: "フランス語（数）", col2: "6 〜 10", col3: "six / sept / huit / neuf / dix", group: "数字" },
  { col1: "フランス語（数）", col2: "11 / 12", col3: "onze / douze", group: "数字" },
  { col1: "イタリア語（数）", col2: "1 〜 5", col3: "uno / due / tre / quattro / cinque", group: "数字" },
  { col1: "イタリア語（数）", col2: "6 〜 10", col3: "sei / sette / otto / nove / dieci", group: "数字" },
  { col1: "スペイン語（数）", col2: "1 〜 5", col3: "uno / dos / tres / cuatro / cinco", group: "数字" },
  { col1: "スペイン語（数）", col2: "6 〜 10", col3: "seis / siete / ocho / nueve / diez", group: "数字" },
  { col1: "ロシア語（数）", col2: "1 〜 5", col3: "один (odin) / два (dva) / три (tri) / четыре (chetyre) / пять (pyat)", group: "数字" },
  { col1: "ロシア語（数）", col2: "6 〜 10", col3: "шесть (shest) / семь (sem) / восемь (vosem) / девять (devyat) / десять (desyat)", group: "数字" },
  { col1: "英語（序数）", col2: "1st 〜 5th", col3: "first / second / third / fourth / fifth", group: "数字" },
  { col1: "英語（序数）", col2: "6th 〜 10th", col3: "sixth / seventh / eighth / ninth / tenth", group: "数字" },
  { col1: "古語（数）", col2: "1 〜 5", col3: "ひと / ふた / み / よ / いつ", group: "数字" },
  { col1: "古語（数）", col2: "6 〜 10", col3: "む / なな / や / ここの / とお", group: "数字" },
  { col1: "漢数字（大字）", col2: "1 〜 5", col3: "壱 / 弐 / 参 / 肆 / 伍", group: "数字" },
  { col1: "漢数字（大字）", col2: "6 〜 10", col3: "陸 / 漆 / 捌 / 玖 / 拾", group: "数字" },
  { col1: "ローマ数字", col2: "1 〜 12", col3: "I / II / III / IV / V / VI / VII / VIII / IX / X / XI / XII", group: "数字" },

  // 言語・語彙（ラテン語・ギリシャ語・英語等）
  { col1: "元素（ラテン語）", col2: "火・水・風・地", col3: "ignis（火） / aqua（水） / ventus（風） / terra（地）", group: "言語・語彙" },
  { col1: "光と闇（ラテン語）", col2: "光・影・闇・星", col3: "lux（光） / umbra（影） / tenebrae（闇） / stella（星）", group: "言語・語彙" },
  { col1: "天体（ラテン語）", col2: "太陽・月・空・夜", col3: "sol（太陽） / luna（月） / caelum（空） / nox（夜）", group: "言語・語彙" },
  { col1: "四季（英語 / 仏語）", col2: "春夏秋冬", col3: "Spring・Printemps / Summer・Été / Autumn・Automne / Winter・Hiver", group: "言語・語彙" },
  { col1: "方角（英語 / 独語）", col2: "東西南北", col3: "North・Nord / South・Süd / East・Ost / West・West", group: "言語・語彙" },
  { col1: "時間（ラテン語）", col2: "永遠・瞬間・記憶", col3: "aeternitas（永遠） / momentum（瞬間） / memoria（記憶）", group: "言語・語彙" },
  { col1: "音・声（ラテン語）", col2: "声・歌・沈黙・響き", col3: "vox（声） / cantus（歌） / silentium（沈黙） / echo（反響）", group: "言語・語彙" },
  { col1: "感情（ギリシャ語）", col2: "愛の4分類", col3: "agape（無償） / eros（情熱） / philia（友情） / storge（家族愛）", group: "言語・語彙" },
  { col1: "気象（英語）", col2: "霧・霜・嵐・オーロラ", col3: "mist / frost / tempest / aurora", group: "言語・語彙" },
  { col1: "金属（ラテン語）", col2: "金・銀・鉄・銅・水銀", col3: "aurum / argentum / ferrum / cuprum / hydrargyrum", group: "言語・語彙" },
  { col1: "音楽記号（伊語）", col2: "強弱・速度", col3: "allegro（快活に） / adagio（緩やかに） / forte（強く） / piano（弱く）", group: "言語・語彙" },
  { col1: "十二支（干支）", col2: "子〜亥", col3: "子 / 丑 / 寅 / 卯 / 辰 / 巳 / 午 / 未 / 申 / 酉 / 戌 / 亥", group: "言語・語彙" },

  // 象徴・モチーフ
  { col1: "タロット（0〜5）", col2: "大アルカナ", col3: "0:愚者 / 1:魔術師 / 2:女教皇 / 3:女帝 / 4:皇帝 / 5:法王", group: "象徴・モチーフ" },
  { col1: "タロット（6〜11）", col2: "大アルカナ", col3: "6:恋人 / 7:戦車 / 8:力 / 9:隠者 / 10:運命の輪 / 11:正義", group: "象徴・モチーフ" },
  { col1: "タロット（12〜16）", col2: "大アルカナ", col3: "12:吊られた男 / 13:死神 / 14:節制 / 15:悪魔 / 16:塔", group: "象徴・モチーフ" },
  { col1: "タロット（17〜21）", col2: "大アルカナ", col3: "17:星 / 18:月 / 19:太陽 / 20:審判 / 21:世界", group: "象徴・モチーフ" },
  { col1: "トランプ（スート）", col2: "4種", col3: "スペード（剣・冬） / ハート（聖杯・春） / ダイヤ（貨幣・夏） / クラブ（杖・秋）", group: "象徴・モチーフ" },
  { col1: "チェスの駒", col2: "6種", col3: "キング / クイーン / ルーク / ビショップ / ナイト / ポーン", group: "象徴・モチーフ" },
  { col1: "七つの大罪", col2: "7種", col3: "傲慢 / 嫉妬 / 憤怒 / 怠惰 / 強欲 / 暴食 / 色欲", group: "象徴・モチーフ" },
  { col1: "七つの美徳", col2: "7種", col3: "純潔 / 節制 / 慈愛 / 勤勉 / 忍耐 / 親切 / 謙虚", group: "象徴・モチーフ" },
  { col1: "月の満ち欠け", col2: "月齢", col3: "新月 / 三日月 / 上弦の月 / 満月 / 下弦の月 / 晦日", group: "象徴・モチーフ" },
  { col1: "四神（方位の霊獣）", col2: "東西南北", col3: "青龍（東・春） / 朱雀（南・夏） / 白虎（西・秋） / 玄武（北・冬）", group: "象徴・モチーフ" },
  { col1: "五感", col2: "感覚", col3: "視覚 / 聴覚 / 嗅覚 / 味覚 / 触覚（＋第六感）", group: "象徴・モチーフ" },
  { col1: "時間帯（和風表現）", col2: "朝〜夜", col3: "黎明 / 払暁 / 白昼 / 黄昏 / 逢魔時 / 宵 / 丑三つ時", group: "象徴・モチーフ" },
  { col1: "性格の二面性ペア", col2: "ギャップ案", col3: "冷静×甘党 / 強気×寂しがり / 礼儀正×毒舌 / 無口×世話焼き", group: "象徴・モチーフ" },
  { col1: "職業・役割（創作向け）", col2: "現代〜幻想", col3: "調香師 / 時計師 / 司書 / 観測者 / 案内人 / 鑑定士", group: "象徴・モチーフ" },
];
