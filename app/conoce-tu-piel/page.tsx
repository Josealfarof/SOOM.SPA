"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { TipoPielFilter } from "@/lib/products";

type SkinKey = "Grasa" | "Mixta" | "Seca" | "Sensible" | "Normal" | "Madura";

interface SkinType {
  value: Exclude<TipoPielFilter, "Todas">;
  label: string;
  description: string;
  swatch: string;
}

const skinTypes: SkinType[] = [
  {
    value: "Normal",
    label: "Piel Normal",
    description: "Luminosa y equilibrada, con poros cerrados.",
    swatch: "linear-gradient(135deg, #D9BB98 0%, #EDDCC2 100%)",
  },
  {
    value: "Grasa",
    label: "Piel Grasa",
    description: "Brillante, con poros abiertos y tendencia a espinillas.",
    swatch: "linear-gradient(135deg, #C9A574 0%, #E8C9A0 55%, #F7E7CC 100%)",
  },
  {
    value: "Sensible",
    label: "Piel Sensible",
    description: "Rojiza, con vasos dilatados; reacciona con facilidad.",
    swatch: "linear-gradient(135deg, #D89C90 0%, #F0C9C0 100%)",
  },
  {
    value: "Seca",
    label: "Piel Seca",
    description: "Opaca y tirante, con poros cerrados y descamación.",
    swatch: "linear-gradient(135deg, #B98A5F 0%, #D3A97E 100%)",
  },
  {
    value: "Mixta",
    label: "Piel Mixta",
    description: "Zona T más grasa; mejillas normales o secas.",
    swatch: "linear-gradient(115deg, #C9A574 0%, #DDB98F 45%, #EAD9BE 55%, #F2E6D2 100%)",
  },
  {
    value: "Madura",
    label: "Piel Madura",
    description: "Pérdida de firmeza y líneas de expresión visibles.",
    swatch: "linear-gradient(135deg, #A8794F 0%, #CBA077 100%)",
  },
];

// Shared base face (bun hairstyle) with a characteristic overlay per skin
// type (shine, redness, dryness, fine lines…) so the difference reads at a
// glance, without needing to hover anything.
function SkinFace({ type }: { type: SkinKey }) {
  const detailed = true;
  return (
    <svg viewBox="0 0 100 110" width="100%" height="100%">
      {/* hair strands */}
      <path d="M23 52 q-5 15 2 28" stroke="var(--bark)" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M77 52 q5 15 -2 28" stroke="var(--bark)" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {/* face */}
      <ellipse cx="50" cy="58" rx="28" ry="30" fill="#F3D9BE" stroke="var(--bark)" strokeWidth="1.3" />
      {/* bun */}
      <rect x="43" y="22" width="14" height="9" rx="3" fill="var(--warm-gray-light)" stroke="var(--bark)" strokeWidth="1" />
      <circle cx="50" cy="17" r="10" fill="var(--warm-gray-light)" stroke="var(--bark)" strokeWidth="1.2" />
      {/* eyes */}
      <path d="M36 56 q4 4 8 0" stroke="var(--bark)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M56 56 q4 4 8 0" stroke="var(--bark)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* blush (subtle, always present) */}
      <ellipse cx="33" cy="68" rx="5" ry="3" fill="rgba(212,164,150,0.35)" />
      <ellipse cx="67" cy="68" rx="5" ry="3" fill="rgba(212,164,150,0.35)" />
      {/* mouth */}
      <path d="M42 77 q8 6 16 0" stroke="var(--bark)" strokeWidth="1.3" fill="none" strokeLinecap="round" />

      {detailed && (
        <>
          {type === "Grasa" && (
            <>
              <ellipse cx="50" cy="38" rx="15" ry="6" fill="rgba(255,196,84,0.55)" />
              <ellipse cx="50" cy="60" rx="5" ry="10" fill="rgba(255,196,84,0.55)" />
              <ellipse cx="50" cy="80" rx="9" ry="4" fill="rgba(255,196,84,0.55)" />
              {[[44, 37], [56, 39], [50, 58], [46, 79], [54, 78]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="0.9" fill="rgba(120,80,30,0.5)" />
              ))}
            </>
          )}
          {type === "Mixta" && (
            <>
              <ellipse cx="50" cy="38" rx="14" ry="5.5" fill="rgba(255,196,84,0.5)" />
              <ellipse cx="50" cy="60" rx="4.5" ry="9" fill="rgba(255,196,84,0.5)" />
              <ellipse cx="33" cy="62" rx="7" ry="9" fill="rgba(255,255,255,0.3)" />
              <ellipse cx="67" cy="62" rx="7" ry="9" fill="rgba(255,255,255,0.3)" />
            </>
          )}
          {type === "Seca" && (
            <>
              <ellipse cx="50" cy="58" rx="28" ry="30" fill="rgba(255,255,255,0.18)" />
              {[[38, 50], [44, 60], [60, 52], [58, 68], [40, 72]].map(([x, y], i) => (
                <path
                  key={i}
                  d={`M${x} ${y} l4 -1.5`}
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              ))}
            </>
          )}
          {type === "Sensible" && (
            <>
              <ellipse cx="32" cy="66" rx="8" ry="6" fill="rgba(214,90,90,0.4)" />
              <ellipse cx="68" cy="66" rx="8" ry="6" fill="rgba(214,90,90,0.4)" />
              <ellipse cx="50" cy="46" rx="6" ry="4" fill="rgba(214,90,90,0.28)" />
              {[[29, 63], [35, 69], [65, 63], [71, 69]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="0.8" fill="rgba(178,58,58,0.6)" />
              ))}
            </>
          )}
          {type === "Normal" && (
            <ellipse cx="50" cy="52" rx="24" ry="22" fill="rgba(255,255,255,0.22)" />
          )}
          {type === "Madura" && (
            <>
              <path d="M32 44 q18 -6 36 0" stroke="rgba(120,90,60,0.45)" strokeWidth="0.9" fill="none" strokeLinecap="round" />
              <path d="M30 52 q4 -3 7 0" stroke="rgba(120,90,60,0.45)" strokeWidth="0.8" fill="none" strokeLinecap="round" />
              <path d="M63 52 q4 -3 7 0" stroke="rgba(120,90,60,0.45)" strokeWidth="0.8" fill="none" strokeLinecap="round" />
              <path d="M40 84 q10 3 20 0" stroke="rgba(120,90,60,0.35)" strokeWidth="0.8" fill="none" strokeLinecap="round" />
            </>
          )}
        </>
      )}
    </svg>
  );
}

function InfoBadge({ label, swatch }: { label: string; swatch: string }) {
  return (
    <span
      className="group/tip absolute"
      style={{ top: "4%", right: "4%" }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <span
        tabIndex={0}
        aria-label={`Ver ejemplo visual de ${label}`}
        className="flex items-center justify-center rounded-full cursor-help"
        style={{
          width: "22px",
          height: "22px",
          fontSize: "0.68rem",
          fontWeight: 700,
          fontFamily: "var(--font-display), serif",
          background: "var(--cream)",
          color: "var(--rose)",
          border: "1.5px solid var(--rose)",
          boxShadow: "0 6px 14px rgba(28,25,22,0.18)",
        }}
      >
        i
      </span>

      <div
        className="pointer-events-none absolute opacity-0 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 transition-opacity duration-200"
        style={{
          top: "calc(100% + 14px)",
          right: "-10px",
          width: "150px",
          background: "var(--cream)",
          border: "1px solid var(--parchment)",
          boxShadow: "0 24px 48px rgba(28, 25, 22, 0.18)",
          padding: "12px",
          zIndex: 30,
        }}
      >
        <div
          style={{
            width: "100%",
            aspectRatio: "1 / 1",
            background: swatch,
            marginBottom: "10px",
          }}
        />
        <p
          style={{
            fontSize: "0.64rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            fontWeight: 700,
            color: "var(--bark)",
            textAlign: "center",
          }}
        >
          {label}
        </p>
        <div
          style={{
            position: "absolute",
            bottom: "100%",
            right: "20px",
            width: 0,
            height: 0,
            borderLeft: "7px solid transparent",
            borderRight: "7px solid transparent",
            borderBottom: "7px solid var(--parchment)",
          }}
        />
      </div>
    </span>
  );
}

export default function ConoceTuPielPage() {
  return (
    <>
      <Navbar />

      <PageHeader
        eyebrow="Diagnóstico de Piel"
        compact
        title={
          <>
            ¡Descubre tu{" "}
            <em style={{ fontStyle: "italic", color: "var(--blush)" }}>tipo de piel</em>!
          </>
        }
        description="Elige el avatar que más se parezca a tu piel y te llevaremos directo a la tienda con productos pensados para ti."
      />

      {/* Skin type grid */}
      <main style={{ background: "var(--cream)", minHeight: "50vh" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 24px 80px" }}>
          <p
            style={{
              textAlign: "center",
              fontSize: "0.72rem",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              color: "var(--rose)",
              fontWeight: 600,
              marginBottom: "28px",
            }}
          >
            Tipos de piel y características
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-8">
            {skinTypes.map((type) => (
              <Link
                key={type.value}
                href={`/catalogo?tipoPiel=${encodeURIComponent(type.value)}`}
                className="flex flex-col items-center text-center group"
                style={{ textDecoration: "none" }}
              >
                <div
                  className="relative transition-transform duration-500 group-hover:-translate-y-1"
                  style={{
                    width: "78%",
                    maxWidth: "128px",
                    aspectRatio: "1 / 1",
                    borderRadius: "50%",
                    background: "#F6DFDD",
                    border: "1px solid rgba(188,140,116,0.25)",
                    boxShadow: "0 16px 32px rgba(28,25,22,0.08)",
                    padding: "8px",
                  }}
                >
                  <SkinFace type={type.value} />
                  <InfoBadge label={type.label} swatch={type.swatch} />
                </div>

                <span
                  className="mt-3"
                  style={{
                    fontSize: "0.82rem",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                    color: "var(--bark)",
                  }}
                >
                  {type.label.replace("Piel ", "")}
                </span>
                <span
                  className="mt-1.5"
                  style={{
                    fontSize: "0.8rem",
                    lineHeight: 1.5,
                    color: "var(--bark)",
                    opacity: 0.75,
                    fontWeight: 400,
                    maxWidth: "170px",
                  }}
                >
                  {type.description}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
