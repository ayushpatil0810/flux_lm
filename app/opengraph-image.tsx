import { ImageResponse } from "next/og";

export const alt = "Flux — Everything you read, finally connected.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          padding: "80px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              backgroundColor: "#2667FF",
            }}
          />
          <span
            style={{
              fontSize: "30px",
              fontWeight: 700,
              color: "#0b0b0c",
              letterSpacing: "-0.02em",
            }}
          >
            Flux
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              fontSize: "74px",
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#0b0b0c",
            }}
          >
            Everything you read, finally connected.
          </div>
          <div
            style={{
              fontSize: "32px",
              fontWeight: 400,
              lineHeight: 1.35,
              color: "#55565c",
              maxWidth: "880px",
            }}
          >
            Cited answers and study tools from your PDFs, slides, spreadsheets,
            videos, and links.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
