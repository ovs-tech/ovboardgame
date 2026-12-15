// Chia nội dung tờ hướng dẫn thành trang của sách lật.
export const GAP = 12; // khoảng cách giữa các khối, khớp với `.book-page` trong CSS

export interface Sheet {
  chapter: number;
  tile?: boolean; // lá bài, xếp nhiều cột
  title?: boolean; // tên nhóm, phải đi cùng hàng ngay sau nó
  alone?: boolean; // chiếm riêng một trang, không đo
}

/** Xếp các khối vào trang: sang chương là sang trang, hết chỗ cũng sang trang. */
export function paginate(blocks: Sheet[], heights: number[], room: number, cols: number): number[][] {
  // Gom thành hàng trước: mỗi hàng là một khối rộng hoặc tối đa `cols` lá.
  const rows: { items: number[]; height: number; first: Sheet }[] = [];
  blocks.forEach((b, i) => {
    const last = rows[rows.length - 1];
    if (b.tile && last?.first.tile && last.first.chapter === b.chapter && last.items.length < cols) {
      last.items.push(i);
      last.height = Math.max(last.height, heights[i] ?? 0);
    } else rows.push({ items: [i], height: heights[i] ?? 0, first: b });
  });
  const pages: number[][] = [];
  let used = 0, chapter = -1, full = false;
  rows.forEach((row, r) => {
    const next = row.first.title ? rows[r + 1] : undefined;
    const need = row.height + (next ? GAP + next.height : 0);
    if (row.first.chapter !== chapter || row.first.alone || full || used + GAP + need > room) {
      pages.push([]);
      used = -GAP;
    }
    pages[pages.length - 1]!.push(...row.items);
    used += GAP + row.height;
    chapter = row.first.chapter;
    full = !!row.first.alone;
  });
  return pages;
}
