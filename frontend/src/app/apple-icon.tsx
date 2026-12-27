import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#071226" }}>
      <svg width="150" height="150" viewBox="0 0 64 64">
        <path d="M6 31 32 12l8 6v-5h6v9l12 9h-9L32 19 15 31z" fill="#D4AF37" />
        <path d="M17 33h9v7h12v-7h9v20h-9v-7H26v7h-9z" fill="#fff" />
      </svg>
    </div>,
    size,
  );
}
