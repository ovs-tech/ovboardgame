// Danh sách skin giao diện và cách chọn skin đang dùng.
// Phát hành skin mới: thêm vào CUỐI danh sách, rồi thêm app/skins/<id>.css.
export const SKINS = [
  { id: 'wood', name: 'Gỗ mộc', about: 'Bàn gỗ quen thuộc', color: '#2a1d16' },
  { id: 'christmas', name: 'Giáng sinh', about: 'Tuyết rơi, dây đèn, làng đêm Noel', color: '#0d1f36' },
] as const;

export type SkinId = (typeof SKINS)[number]['id'];

export const LATEST: SkinId = SKINS[SKINS.length - 1]!.id;
export const SKIN_KEY = 'ovbg.skin';
/** '0' là tắt hoạt cảnh (tuyết rơi, xe tuần lộc). */
export const MOTION_KEY = 'ovbg.motion';

/** Lưu kèm skin mới nhất lúc chọn, để biết sau đó có skin nào mới ra không. */
export const saveSkin = (skin: SkinId) => JSON.stringify({ skin, latest: LATEST });

/** Skin mới ra thì được dùng ngay; còn không thì giữ lựa chọn của người chơi. */
export function pickSkin(raw: string | null): SkinId {
  try {
    const saved = JSON.parse(raw ?? 'null');
    if (saved.latest === LATEST && SKINS.some((s) => s.id === saved.skin)) return saved.skin;
  } catch {}
  return LATEST;
}

/** Chạy trong <head> trước khi vẽ, để trang không nháy skin cũ. Cùng cách chọn với `pickSkin`. */
export const bootScript = `(function(){var s=${JSON.stringify(LATEST)},m=true;try{var v=JSON.parse(localStorage.getItem('${SKIN_KEY}'));if(v&&v.latest===s&&${JSON.stringify(SKINS.map((x) => x.id))}.indexOf(v.skin)>=0)s=v.skin}catch(e){}try{m=localStorage.getItem('${MOTION_KEY}')!=='0'}catch(e){}var d=document.documentElement.dataset;d.skin=s;d.motion=m?'on':'off'})()`;
