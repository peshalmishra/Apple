import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "A birthday surprise, made with love";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{
      display: "flex",
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      background: "radial-gradient(ellipse at 50% 45%, #38213d 0%, #100d18 72%)",
      color: "#fff8f4",
      fontFamily: "Georgia, serif",
    }}>
      <div style={{
        display: "flex",
        width: 144,
        height: 144,
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid rgba(238,120,154,.5)",
        borderRadius: 72,
        color: "#ee789a",
        fontSize: 88,
      }}>♥</div>
      <div style={{ display: "flex", marginTop: 32, fontSize: 58, letterSpacing: -2 }}>Wishes worth sharing</div>
      <div style={{ display: "flex", marginTop: 18, color: "#c2b6c8", fontFamily: "Arial, sans-serif", fontSize: 21, letterSpacing: 5 }}>
        A BIRTHDAY SURPRISE, MADE WITH LOVE
      </div>
    </div>,
    { ...size },
  );
}
