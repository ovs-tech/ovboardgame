/** Bỏ phần sau `?` và `#` (mã phòng, luật nhà) trước khi gửi địa chỉ đi nơi khác. Chuỗi rỗng giữ nguyên. */
export function cleanUrl(url: string, base?: string) {
  if (!url) return '';
  const { origin, pathname } = new URL(url, base);
  return origin + pathname;
}
