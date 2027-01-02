import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Default picture shown when a Roven Collection link is shared (WhatsApp, Facebook, X).
// Product pages with a photo use that photo instead.
export const alt = "Roven Collection: watches with cash on delivery in Pakistan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/brand/roven-mark.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0b0b0b", color: "#f8f8f8" }}>
        <img src={logoSrc} width={168} height={112} alt="" style={{ filter: "brightness(0) invert(1)" }} />
        <div style={{ marginTop: 36, fontSize: 84, fontWeight: 700, letterSpacing: 4 }}>ROVEN COLLECTION</div>
        <div style={{ marginTop: 18, fontSize: 36, color: "#c9c9c9" }}>Watches for men and women · Cash on delivery across Pakistan</div>
      </div>
    ),
    size,
  );
}
