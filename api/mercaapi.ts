// Propuestas de valores nutricionales para un ingrediente nuevo, de las etiquetas de Mercadona (Hacendado).
// mercaapi (API no oficial y gratuita) no deja llamarla desde el navegador, así que la app pasa por aquí.
// GET /api/mercaapi?nombre=hummus → [{ nombre, kcal, proteinas, hidratos, grasas, …, categoria, envase }]

type Nutri = {
  calories: number | null; protein: number | null; total_carbohydrate: number | null; total_fat: number | null;
  dietary_fiber: number | null; total_sugars: number | null; saturated_fat: number | null; salt: number | null;
};
type Producto = {
  name: string; packaging: string | null; unit_size: number | null; is_variable_weight: boolean;
  category?: { name: string } | null; nutritional_information?: Nutri | null;
};

const redondo = (v: number | null | undefined, d = 1) => (v == null ? undefined : Math.round(v * 10 ** d) / 10 ** d);

export async function GET(request: Request) {
  const nombre = (new URL(request.url).searchParams.get('nombre') || '').trim().slice(0, 60);
  if (nombre.length < 2) return Response.json([], { status: 400 });
  try {
    const r = await fetch(`https://mercaapi.sgn.space/api/products/closest?name=${encodeURIComponent(nombre)}&limit=6`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return Response.json({ error: 'mercaapi' }, { status: 502 });
    const lista = (await r.json()) as { score: number; product: Producto }[];
    const propuestas = lista
      .map((x) => x.product)
      .filter((p) => p.nutritional_information?.calories != null && p.nutritional_information.protein != null)
      // El mismo producto sale a veces repetido (otro formato de venta).
      .filter((p, k, ps) => ps.findIndex((q) => q.name === p.name) === k)
      .slice(0, 4)
      .map((p) => {
        const n = p.nutritional_information!;
        // El envase solo si es una pieza de peso fijo («Tarrina» de 0,24 kg → 1 tarrina ≈ 240 g); un «Pack-3» no sirve.
        const envase = p.packaging && !/pack|\d/i.test(p.packaging) && p.unit_size && !p.is_variable_weight ? { unidad: p.packaging.toLowerCase(), gramos: Math.round(p.unit_size * 1000) } : undefined;
        return {
          nombre: p.name,
          kcal: redondo(n.calories, 0)!,
          proteinas: redondo(n.protein)!,
          hidratos: redondo(n.total_carbohydrate) ?? 0,
          grasas: redondo(n.total_fat) ?? 0,
          fibra: redondo(n.dietary_fiber),
          azucares: redondo(n.total_sugars),
          saturadas: redondo(n.saturated_fat),
          sal: redondo(n.salt, 2),
          categoria: p.category?.name,
          envase,
        };
      });
    return Response.json(propuestas, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
  } catch {
    return Response.json({ error: 'mercaapi' }, { status: 504 });
  }
}
