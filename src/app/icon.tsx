/**
 * PWA・ブラウザタブ用のアプリアイコン（512x512 PNG）を生成します。
 */
import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#2b2b2b",
          color: "#f5f5f5",
          borderRadius: "96px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 210,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          OC
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 48,
            letterSpacing: "0.18em",
            color: "#c8c8c8",
          }}
        >
          BOOK
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
