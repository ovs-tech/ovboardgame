// Hình học đảo: 19 ô lục giác, 54 đỉnh, 72 cạnh. Ô đỉnh nhọn, toạ độ tính theo bán kính 1.
const W = Math.sqrt(3);
export const HEXES: { x: number; y: number; corners: number[] }[] = [];
export const VERTICES: { x: number; y: number }[] = [];
export const EDGES: [number, number][] = [];

const vertexId = (x: number, y: number) => {
  const found = VERTICES.findIndex((v) => Math.hypot(v.x - x, v.y - y) < 0.1);
  return found >= 0 ? found : VERTICES.push({ x, y }) - 1;
};
[3, 4, 5, 4, 3].forEach((count, row) => {
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * W;
    const y = (row - 2) * 1.5;
    const corners = [0, 1, 2, 3, 4, 5].map((k) => {
      const a = (Math.PI / 3) * k - Math.PI / 2;
      return vertexId(x + Math.cos(a), y + Math.sin(a));
    });
    HEXES.push({ x, y, corners });
    corners.forEach((a, k) => {
      const b = corners[(k + 1) % 6]!;
      if (!EDGES.some(([c, d]) => (c === a && d === b) || (c === b && d === a))) EDGES.push([a, b]);
    });
  }
});

export const edgesAt = (v: number) => EDGES.flatMap(([a, b], e) => (a === v || b === v ? [e] : []));
export const neighbours = (v: number) => edgesAt(v).map((e) => (EDGES[e]![0] === v ? EDGES[e]![1] : EDGES[e]![0]));

/** Cạnh ven biển, xếp theo vòng. */
export const COAST = EDGES.map((_, e) => e)
  .filter((e) => HEXES.filter((h) => EDGES[e]!.every((v) => h.corners.includes(v))).length === 1)
  .sort((a, b) => angle(a) - angle(b));
function angle(e: number) {
  const [a, b] = EDGES[e]!;
  return Math.atan2(VERTICES[a]!.y + VERTICES[b]!.y, VERTICES[a]!.x + VERTICES[b]!.x);
}
