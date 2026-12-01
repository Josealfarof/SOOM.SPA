"use client";

export function CatalogSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        gap: "28px",
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ background: "var(--linen)", border: "1px solid var(--parchment)" }}>
          <div
            style={{
              aspectRatio: "3/4",
              background:
                "linear-gradient(100deg, var(--linen) 30%, var(--parchment) 50%, var(--linen) 70%)",
              backgroundSize: "200% 100%",
              animation: "soomShimmer 1.6s ease-in-out infinite",
            }}
          />
          <div style={{ padding: "16px 18px 18px" }}>
            <div style={{ width: "40%", height: "10px", background: "var(--parchment)", marginBottom: "10px" }} />
            <div style={{ width: "80%", height: "14px", background: "var(--parchment)", marginBottom: "8px" }} />
            <div style={{ width: "60%", height: "10px", background: "var(--parchment)" }} />
          </div>
        </div>
      ))}
      <style jsx global>{`
        @keyframes soomShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

export function CatalogError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <span
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "64px",
          color: "var(--blush)",
          fontWeight: 300,
        }}
      >
        숨
      </span>
      <p style={{ color: "var(--warm-gray)", fontSize: "0.9rem", maxWidth: "360px" }}>
        {message || "No pudimos cargar el catálogo en este momento."}
      </p>
      <button
        onClick={onRetry}
        style={{
          fontSize: "0.7rem",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          fontWeight: 600,
          color: "white",
          background: "var(--sage-dark)",
          border: "none",
          padding: "12px 22px",
          cursor: "pointer",
        }}
      >
        Reintentar
      </button>
    </div>
  );
}
