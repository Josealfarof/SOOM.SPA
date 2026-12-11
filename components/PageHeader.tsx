import { ReactNode } from "react";

interface Props {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  /** Smaller header so the page content shows above the fold. */
  compact?: boolean;
}

export default function PageHeader({ eyebrow, title, description, compact = false }: Props) {
  return (
    <header
      style={{
        background: "var(--sage-dark)",
        paddingTop: compact ? "104px" : "112px",
        paddingBottom: compact ? "26px" : "44px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          fontFamily: "var(--font-display), serif",
          fontSize: "clamp(120px, 22vw, 280px)",
          fontWeight: 300,
          color: "rgba(255,255,255,0.025)",
          right: "5%",
          top: "50%",
          transform: "translateY(-50%)",
          userSelect: "none",
          pointerEvents: "none",
          lineHeight: 1,
        }}
      >
        숨
      </div>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background:
            "linear-gradient(90deg, rgba(255,255,255,0.1), rgba(255,255,255,0.35), rgba(255,255,255,0.1))",
        }}
      />

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 40px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div className={`flex items-center gap-4 ${compact ? "mb-2" : "mb-4"}`}>
          <span style={{ width: "32px", height: "1px", background: "var(--blush)", display: "block" }} />
          <span
            style={{
              fontSize: "0.62rem",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "var(--blush)",
              fontWeight: 500,
            }}
          >
            {eyebrow}
          </span>
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display), 'Cormorant Garamond', serif",
            fontSize: compact ? "clamp(28px, 3.2vw, 40px)" : "clamp(32px, 5vw, 58px)",
            fontWeight: 300,
            color: "white",
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h1>
        {description && (
          <p
            style={{
              color: compact ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.5)",
              marginTop: compact ? "8px" : "12px",
              fontSize: compact ? "0.88rem" : "0.82rem",
              fontWeight: 300,
              maxWidth: compact ? "620px" : "440px",
              lineHeight: 1.65,
            }}
          >
            {description}
          </p>
        )}
      </div>
    </header>
  );
}
