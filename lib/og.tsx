import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/** Image de partage (Open Graph) aux couleurs de Budget Zen. */
export function renderOg({
  kicker,
  title,
  footer,
}: {
  kicker: string;
  title: string;
  footer?: string;
}) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#E3F4EC",
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 30,
          fontWeight: 700,
          color: "#2E7D5B",
          textTransform: "uppercase",
          letterSpacing: 2,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: title.length > 60 ? 60 : 72,
          fontWeight: 800,
          color: "#1F5C43",
          lineHeight: 1.1,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", fontSize: 44, fontWeight: 800, color: "#1F5C43" }}>
          Budget Zen
        </div>
        {footer && (
          <div
            style={{
              display: "flex",
              background: "#F2B705",
              color: "#1F2937",
              fontSize: 28,
              fontWeight: 700,
              padding: "12px 28px",
              borderRadius: 999,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    ogSize,
  );
}
