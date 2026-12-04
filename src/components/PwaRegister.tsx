/**
 * Service Worker をブラウザへ登録するためのクライアントコンポーネント。
 */
"use client";

import { useEffect } from "react";

export default function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // 開発環境や非対応ブラウザでのエラーは無視します
    });
  }, []);

  return null;
}
