// Danh sách skin giao diện và cách chọn skin đang dùng.
// Phát hành skin mới: thêm vào CUỐI danh sách, rồi thêm app/skins/<id>.css.
export const SKINS = [
  { id: 'wood', name: 'Gỗ mộc', about: 'Bàn gỗ quen thuộc', color: '#2a1d16' },
  { id: 'christmas', name: 'Giáng sinh', about: 'Tuyết rơi, dây đèn, làng đêm Noel', color: '#0d1f36' },
  { id: 'newyear', name: 'Năm mới', about: 'Pháo hoa, đèn lồng, đào mai đón giao thừa', color: '#150a2b' },
] as const;

export type SkinId = (typeof SKINS)[number]['id'];

export const LATEST: SkinId = SKINS[SKINS.length - 1]!.id;
export const SKIN_KEY = 'ovbg.skin';
/** '0' là tắt hoạt cảnh (pháo hoa, tuyết rơi...). */
export const MOTION_KEY = 'ovbg.motion';
/** '1' là diễn hiệu ứng khi chơi cả lúc máy bật "giảm chuyển động" (mặc định theo máy). */
export const FX_KEY = 'ovbg.fx';
/** '0' là tắt lớp phủ xám trên bàn khi tới lượt máy (mặc định bật). */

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

/** Dữ liệu cho `bootScript`, đặt trên thẻ script dưới dạng data-*. */
export const bootData = { 'data-latest': LATEST, 'data-skins': SKINS.map((s) => s.id).join(' ') };

/**
 * Chạy trong <head> trước khi vẽ, để trang không nháy skin cũ. Cùng cách chọn với `pickSkin`.
 * Là chuỗi cố định, không ghép giá trị vào mã; khoá lưu trữ phải khớp SKIN_KEY, MOTION_KEY và FX_KEY (có test).
 */
export const bootScript = `(function(){var a=document.currentScript.dataset,s=a.latest,m=true;try{var v=JSON.parse(localStorage.getItem('ovbg.skin'));if(v&&v.latest===s&&a.skins.split(' ').indexOf(v.skin)>=0)s=v.skin}catch(e){}try{m=localStorage.getItem('ovbg.motion')!=='0'}catch(e){}var d=document.documentElement.dataset;d.skin=s;d.motion=m?'on':'off';try{if(localStorage.getItem('ovbg.fx')==='1')d.fx='on'}catch(e){}})()`;
