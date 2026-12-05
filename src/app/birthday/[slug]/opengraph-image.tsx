import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Happy Birthday, Roshani — made with love";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        background: "radial-gradient(ellipse at 50% 45%, #38213d 0%, #100d18 72%)",
        color: "#fff8f4",
        fontFamily: "Georgia, serif",
      }}
    >
      <div
        style={{
          display: "flex",
          width: 144,
          height: 144,
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(238,120,154,.5)",
          borderRadius: 72,
          color: "#ee789a",
        }}
      >
        <svg width="72" height="72" viewBox="0 0 24 24" fill="#ee789a">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
      <div style={{ display: "flex", marginTop: 32, fontSize: 58, letterSpacing: -2 }}>Happy Birthday, Roshani</div>
      <div style={{ display: "flex", marginTop: 18, color: "#c2b6c8", fontFamily: "Arial, sans-serif", fontSize: 21, letterSpacing: 5 }}>
        MADE WITH LOVE, FROM PESHAL
      </div>
    </div>,
    { ...size },
  );
}
