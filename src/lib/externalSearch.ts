/**
 * 誕生花・花個紋など諸説ある情報や詳細解説を、外部検索で安全に調べるためのURL生成ヘルパー。
 */

/**
 * 指定された月・日から誕生花を検索するURLを生成します。
 */
export function buildBirthFlowerSearchUrl(month: string, day: string): string {
  const m = month.trim();
  const d = day.trim();
  const datePart = [m ? `${m}月` : "", d ? `${d}日` : ""].join("");
  const query = datePart ? `${datePart} 誕生花 花言葉` : "誕生花 花言葉";
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

/**
 * 指定された月・日から花個紋を検索するURLを生成します。
 */
export function buildHanakomonSearchUrl(month: string, day: string): string {
  const m = month.trim();
  const d = day.trim();
  const datePart = [m ? `${m}月` : "", d ? `${d}日` : ""].join("");
  const query = datePart ? `${datePart} 花個紋` : "花個紋";
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

/**
 * 任意のキーワードとトピックで外部検索するURLを生成します。
 */
export function buildKeywordSearchUrl(keyword: string, topic = ""): string {
  const q = [keyword.trim(), topic.trim()].filter(Boolean).join(" ");
  return `https://www.google.com/search?q=${encodeURIComponent(q || "創作 モチーフ")}`;
}

/**
 * 花の名前からGoogle画像検索を開くURLを生成します。
 */
export function buildFlowerPhotoSearchUrl(flowerName: string): string {
  const baseName = flowerName.replace(/（.*?）/g, "").trim();
  const query = `${baseName || flowerName} 花`;
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;
}

/**
 * 星・星座の名前から詳細を調べるGoogle検索URLを生成します。
 */
export function buildConstellationDetailSearchUrl(name: string): string {
  const baseName = name.replace(/（.*?）/g, "").trim() || name.trim();
  const query = baseName.endsWith("座") ? baseName : `${baseName} 星`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

/**
 * 入力した日本語単語を指定言語コードのGoogle翻訳で開くURLを生成します。
 */
export function buildGoogleTranslateUrl(
  text: string,
  targetLangCode: string
): string {
  const trimmed = text.trim();
  if (!trimmed) {
    return `https://translate.google.com/?sl=ja&tl=${encodeURIComponent(targetLangCode)}`;
  }
  return `https://translate.google.com/?sl=ja&tl=${encodeURIComponent(targetLangCode)}&text=${encodeURIComponent(trimmed)}&op=translate`;
}
