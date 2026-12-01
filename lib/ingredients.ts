import { Product } from "./products";

export interface Ingredient {
  slug: string;
  name: string;
  subtitle: string;
  keywords: string[];
  benefits: string;
  howItWorks: string;
  origin: string;
}

export const ingredients: Ingredient[] = [
  {
    slug: "centella-asiatica",
    name: "Centella Asiática",
    subtitle: "La calmante reparadora",
    keywords: ["centella"],
    benefits:
      "Repara la barrera cutánea, mejora la circulación y reduce la inflamación. Es la aliada número uno para pieles sensibles, irritadas o recién exfoliadas.",
    howItWorks:
      "Sus compuestos activos, asiaticósido y madecassósido, estimulan la producción de colágeno y aceleran la regeneración celular. Además aporta una potente acción antioxidante que frena el daño de los radicales libres.",
    origin:
      "Se le conoce como \"hierba del tigre\": la tradición asiática cuenta que los tigres heridos se revolcaban sobre esta planta para sanar. La medicina china y ayurvédica la usa desde hace siglos para tratar heridas y mejorar la circulación.",
  },
  {
    slug: "niacinamida",
    name: "Niacinamida",
    subtitle: "La reguladora todo-en-uno",
    keywords: ["niacinamide", "niacinamida"],
    benefits:
      "Controla el exceso de sebo, minimiza la apariencia de los poros, uniforma el tono y fortalece la barrera cutánea. Funciona bien en casi cualquier tipo de piel.",
    howItWorks:
      "Como forma activa de la vitamina B3, estimula la síntesis de ceramidas (los \"ladrillos\" que sellan la hidratación) y bloquea la transferencia de melanina hacia la superficie de la piel, lo que aclara manchas con el tiempo.",
    origin:
      "Aunque se estudia en dermatología desde mediados del siglo XX, fue el boom del K-beauty el que la popularizó como ingrediente estrella de sueros multiuso, por su perfil suave y su compatibilidad con otros activos.",
  },
  {
    slug: "pdrn",
    name: "PDRN",
    subtitle: "El regenerador de origen marino",
    keywords: ["pdrn"],
    benefits:
      "Favorece la regeneración de tejido, estimula la producción de colágeno propio y aporta un efecto \"relleno\" visible. Ideal para pieles maduras o que buscan firmeza.",
    howItWorks:
      "El PDRN (polideoxirribonucleótido) se obtiene de ADN de salmón purificado. Al aplicarse sobre la piel, activa los receptores de adenosina que aceleran la reparación celular y la formación de nuevos vasos sanguíneos.",
    origin:
      "Antes de llegar al skincare, el PDRN se usaba en medicina regenerativa para cicatrización de heridas y tratamientos post-quirúrgicos. Corea lo llevó a la cosmética con tratamientos como el famoso \"salmon DNA\".",
  },
  {
    slug: "heartleaf",
    name: "Heartleaf (Quercetinol)",
    subtitle: "El antiinflamatorio tradicional",
    keywords: ["heartleaf"],
    benefits:
      "Calma la piel irritada, reduce el enrojecimiento y ayuda a controlar el acné gracias a su acción antibacteriana. Perfecto para rutinas de doble limpieza en piel sensible o grasa.",
    howItWorks:
      "También llamada Houttuynia Cordata, contiene quercetina y otros flavonoides con fuerte acción antiinflamatoria y antimicrobiana que calman la piel reactiva casi al instante.",
    origin:
      "Es una planta usada por siglos en la medicina tradicional coreana, tanto en infusiones como en remedios tópicos para infecciones y afecciones de la piel.",
  },
  {
    slug: "acido-hialuronico",
    name: "Ácido Hialurónico",
    subtitle: "El imán de hidratación",
    keywords: ["hialuronic", "hyaluronic", "hialurónico"],
    benefits:
      "Hidrata en profundidad, rellena líneas de deshidratación y deja la piel con un efecto \"plump\" inmediato. Combina con prácticamente cualquier rutina.",
    howItWorks:
      "Es capaz de retener hasta mil veces su peso en agua. Los productos coreanos suelen combinar hialurónico de distintos pesos moleculares para hidratar tanto la superficie como las capas más profundas.",
    origin:
      "Se produce naturalmente en nuestra piel, pero su nivel disminuye con la edad. Por eso se repone de forma tópica desde fórmulas cada vez más ligeras y biodisponibles.",
  },
  {
    slug: "acido-azelaico",
    name: "Ácido Azelaico",
    subtitle: "El aliado anti-rojeces",
    keywords: ["azelaic", "azelaico"],
    benefits:
      "Reduce la rojez, unifica el tono y ayuda a controlar el acné con una acción mucho más suave que otros exfoliantes. Apto incluso para piel con rosácea.",
    howItWorks:
      "Es un ácido dicarboxílico que se encuentra de forma natural en granos como el trigo, la cebada y el centeno. Actúa como antibacteriano leve y regula la queratinización, por lo que destapa poros sin irritar.",
    origin:
      "Se identificó originalmente como un subproducto de un hongo que afecta a los cereales, y hoy se sintetiza para uso dermatológico en concentraciones seguras para uso diario.",
  },
  {
    slug: "retinol",
    name: "Retinol",
    subtitle: "El renovador celular",
    keywords: ["retinol", "retinal"],
    benefits:
      "Acelera la renovación celular, suaviza líneas finas y mejora la textura de la piel. Es uno de los activos antiage con más respaldo en el mundo del skincare.",
    howItWorks:
      "Como derivado de la vitamina A, el retinol se convierte en ácido retinoico dentro de la piel, acelerando el recambio celular y estimulando la producción de colágeno. Debe introducirse de forma gradual por su fotosensibilidad.",
    origin:
      "Es el \"padre\" de todos los retinoides modernos. Las fórmulas coreanas suelen encapsularlo o combinarlo con calmantes como la centella para hacerlo más tolerable desde el primer uso.",
  },
  {
    slug: "vitamina-c",
    name: "Vitamina C",
    subtitle: "La iluminadora antioxidante",
    keywords: ["vitamin c", "vitamina c"],
    benefits:
      "Ilumina el rostro, difumina manchas y protege la piel del daño ambiental. Es un clásico para quienes buscan un glow uniforme y luminoso.",
    howItWorks:
      "Es un potente antioxidante que neutraliza radicales libres generados por el sol y la contaminación, a la vez que inhibe la producción de melanina responsable de las manchas.",
    origin:
      "Es inestable al contacto con luz y aire, por lo que las marcas coreanas desarrollaron formatos especiales —ampollas selladas, cápsulas, envases opacos— para mantenerla activa hasta el último uso.",
  },
];

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function productsForIngredient(
  products: Product[],
  ingredient: Ingredient,
  limit = 4
): Product[] {
  const keywords = ingredient.keywords.map(normalize);

  return products
    .filter((p) => {
      const haystack = normalize(
        [p.name, p.description, p.tipoProducto, p.beneficio].filter(Boolean).join(" ")
      );
      return keywords.some((k) => haystack.includes(k));
    })
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    .slice(0, limit);
}
