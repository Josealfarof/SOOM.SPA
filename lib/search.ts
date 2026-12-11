import { Product } from "./products";

const STOPWORDS = new Set([
  "como", "cómo", "que", "qué", "cual", "cuál", "cuales", "cuáles",
  "donde", "dónde", "usar", "aplicar", "uso", "duda", "dudas",
  "pregunta", "preguntas", "para", "por", "con", "de", "del", "la",
  "el", "los", "las", "un", "una", "unos", "unas", "mi", "tu", "su",
  "es", "son", "tengo", "quiero", "necesito", "hay", "tiene", "tienen",
  "y", "o", "a", "en", "al", "sobre", "me", "sirve", "sirven",
]);

function normalize(text: string | null | undefined): string {
  return (text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function searchableText(p: Product): string {
  return normalize(
    [
      p.name,
      p.brand,
      p.category,
      p.tipoProducto,
      p.beneficio,
      p.tipoPiel,
      p.concern,
      p.tag,
      p.description,
    ]
      .filter(Boolean)
      .join(" ")
  );
}

export interface SearchResult {
  product: Product;
  score: number;
}

export function searchProducts(
  products: Product[],
  query: string,
  limit = 8
): SearchResult[] {
  const normalizedQuery = normalize(query).trim();
  if (normalizedQuery.length < 2) return [];

  const tokens = normalizedQuery
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

  // If every word was a stopword, fall back to the raw query as one token
  const searchTokens = tokens.length > 0 ? tokens : [normalizedQuery];

  const results: SearchResult[] = [];

  for (const product of products) {
    const haystack = searchableText(product);
    const name = normalize(product.name);
    const brand = normalize(product.brand);
    let score = 0;

    for (const token of searchTokens) {
      if (name.includes(token)) score += 3;
      else if (brand.includes(token)) score += 2;
      else if (haystack.includes(token)) score += 1;
    }

    if (score > 0) results.push({ product, score });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
