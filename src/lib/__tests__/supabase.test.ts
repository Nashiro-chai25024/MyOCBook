/**
 * supabase.ts の URL 正規化ヘルパーに関するユニットテスト。
 */
import { describe, expect, it } from "vitest";
import { normalizeSupabaseUrl } from "@/lib/supabase";

describe("normalizeSupabaseUrl", () => {
  it("通常のプロジェクトURLと /rest/v1 付きURLのどちらもルートURLへ正規化する", () => {
    expect(normalizeSupabaseUrl("https://example.supabase.co")).toBe(
      "https://example.supabase.co"
    );
    expect(normalizeSupabaseUrl("https://example.supabase.co/rest/v1")).toBe(
      "https://example.supabase.co"
    );
    expect(normalizeSupabaseUrl("  https://example.supabase.co/  ")).toBe(
      "https://example.supabase.co"
    );
  });

  it("空文字や不正なURLでは null を返す", () => {
    expect(normalizeSupabaseUrl(undefined)).toBeNull();
    expect(normalizeSupabaseUrl("")).toBeNull();
    expect(normalizeSupabaseUrl("not-a-url")).toBeNull();
  });
});
