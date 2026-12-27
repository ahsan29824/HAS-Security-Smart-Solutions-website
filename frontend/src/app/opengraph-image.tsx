import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}, Karachi`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a link to the website is shared on WhatsApp, Facebook and similar. */
export default async function OpengraphImage() {
  const camera = `data:image/png;base64,${(await readFile(join(process.cwd(), "src/assets/share-camera.png"))).toString("base64")}`;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#071226", color: "#fff", position: "relative" }}>
      <div style={{ position: "absolute", right: -90, top: 35, width: 560, height: 560, borderRadius: 560, background: "#F5C542", display: "flex" }} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={camera} width={500} style={{ position: "absolute", right: 24, top: 125 }} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 70, width: 720 }}>
        <svg width="330" height="139" viewBox="0 0 304 128">
          <path d="M4 60 94 4l72 45h-17L94 15z" fill="#F5C542" />
          <path d="M122 8h13v22l-13-8z" fill="#F5C542" />
          <path d="M84 25h8.5v8H84zM95.5 25h8.5v8h-8.5zM84 36h8.5v8H84zM95.5 36h8.5v8h-8.5z" fill="#F5C542" />
          <path d="M44 46l18-10v34h32V50h18v54H94V85H62v19H44z" fill="#fff" />
          <path d="M150 50h20l34 54h-21l-23-38-23 38h-21z" fill="#fff" />
          <path d="M288 50l-5 13h-44c-6 0-6 8 0 8h24c26 0 24 33-2 33h-53l5-13h45c7 0 7-8 0-8h-23c-26 0-25-33 2-33z" fill="#fff" />
          <path d="M12 98c30 28 104 20 156-6 46-23 88-27 134-21-48 3-82 13-122 33-56 28-140 30-168-6z" fill="#F5C542" stroke="#071226" strokeWidth="3.5" />
        </svg>
        <div style={{ display: "flex", fontSize: 54, marginTop: 34, lineHeight: 1.15 }}>Security Smart Solutions</div>
        <div style={{ display: "flex", fontSize: 31, marginTop: 20, color: "#c9d6e8", lineHeight: 1.4, width: 580 }}>CCTV, fire alarm, access control, POS and automatic gates in Karachi</div>
        <div style={{ display: "flex", fontSize: 38, marginTop: 28, color: "#F5C542" }}>{site.phone}</div>
      </div>
    </div>,
    size,
  );
}
