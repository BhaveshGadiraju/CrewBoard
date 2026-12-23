import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Crewboard. Good people. Great things. Together.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const mark = await readFile(join(process.cwd(), "app/icon.svg"), "base64");
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 80,
        background: "#0f4a37",
        color: "#faf8f1",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", fontSize: 88, lineHeight: 1.05 }}>
        <span>Good people.</span>
        <span>Great things.</span>
        <span style={{ color: "#ffcf59" }}>Together.</span>
        <span style={{ marginTop: 40, fontSize: 36 }}>Crewboard</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain images */}
      <img alt="" width={400} height={400} src={`data:image/svg+xml;base64,${mark}`} />
    </div>,
    size,
  );
}
