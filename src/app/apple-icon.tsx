/**
 * iOS ホーム画面追加用のアイコン（180x180 PNG）を生成します。
 */
import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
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
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 74,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          OC
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 18,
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
