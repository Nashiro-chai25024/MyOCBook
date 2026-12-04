/**
 * PWA（Web App Manifest）定義。
 * ホーム画面に追加した際に、独立したアプリとして起動するよう設定します。
 */
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MyOCBook",
    short_name: "MyOCBook",
    description:
      "一次創作の発想の引き出しを増やし、設定をコンパクトに記録・整理できる設定帳アプリ",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5f5",
    theme_color: "#2b2b2b",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
