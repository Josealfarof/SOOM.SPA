"use client";

/**
 * On-brand placeholder shown when a product has no images. Used anywhere
 * an <img> would otherwise be broken: product cards, modal gallery, cart,
 * search results.
 */
export default function ImagePlaceholder({
  brand,
  aspectRatio = "3/4",
  compact = false,
  style,
}: {
  brand?: string;
  aspectRatio?: string;
  /** Smaller rendering for thumbnails (cart rows, search results, mini-carts) — hides the brand label. */
  compact?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center"
      style={{
        aspectRatio,
        background: "var(--linen)",
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-display), 'Cormorant Garamond', serif",
          fontSize: compact ? "1.1rem" : "clamp(28px, 8vw, 56px)",
          color: "var(--parchment)",
          fontWeight: 300,
          lineHeight: 1,
        }}
      >
        숨
      </span>
      {brand && !compact && (
        <span
          style={{
            marginTop: "8px",
            fontSize: "0.56rem",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "var(--warm-gray-light)",
            fontWeight: 600,
            textAlign: "center",
            padding: "0 10px",
          }}
        >
          {brand}
        </span>
      )}
    </div>
  );
}
