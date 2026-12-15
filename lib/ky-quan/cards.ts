// Lá bài và kỳ quan. Tài nguyên: 0 gỗ, 1 đá, 2 gạch, 3 quặng (thô); 4 kính, 5 giấy, 6 lụa (tinh).
import { tr } from '../i18n';
export const RES = ['🌲', '🗿', '🧱', '⛓️', '🍶', '📜', '🧣'];
export type Type = 'tho' | 'tinh' | 'dan' | 'buon' | 'quan' | 'hoc' | 'hoi';
export const TYPES: Record<Type, { name: string; color: string }> = {
  tho: { name: tr('Nguyên liệu'), color: '#c9a27a' },
  tinh: { name: tr('Thủ công'), color: '#c5cad3' },
  dan: { name: tr('Dân sinh'), color: '#9cc3f0' },
  buon: { name: tr('Buôn bán'), color: '#f3d36b' },
  quan: { name: tr('Quân sự'), color: '#ee8b8b' },
  hoc: { name: tr('Học thuật'), color: '#9fd9a4' },
  hoi: { name: tr('Phường hội'), color: '#c4a5e0' },
};
type Scope = 'self' | 'near' | 'all';
/** Thưởng tính theo số lá (hoặc tầng kỳ quan, hoặc trận thua) của mình và hàng xóm. */
export interface Per { of: (Type | 'tang' | 'thua')[]; who: Scope; vp?: number; coins?: number }
export interface Gain {
  vp?: number;
  coins?: number;
  shields?: number;
  science?: number; // 0, 1, 2; 3 là ký hiệu tự chọn
  make?: number[][]; // mỗi phần tử là một nguồn, chọn một trong các loại
  trade?: 'left' | 'right' | 'made'; // mua rẻ còn 1 xu
  per?: Per;
}
export interface Card extends Gain {
  id: number;
  age: number;
  name: string;
  type: Type;
  price: number;
  cost: number[]; // danh sách loại tài nguyên
  from?: string; // đã có lá này thì xây miễn phí
}

const list: Card[] = [];
const card = (age: number, type: Type, name: string, price: string, gain: Gain, from?: string) => {
  // Giá viết gọn: chữ số là loại tài nguyên, "$1" là 1 xu.
  const coins = price.startsWith('$') ? Number(price.slice(1)) : 0;
  list.push({ id: list.length, age, type, name, price: coins, cost: coins ? [] : [...price].map(Number), from, ...gain });
};

card(1, 'tho', tr('Trại gỗ'), '', { make: [[0]] });
card(1, 'tho', tr('Mỏ đá'), '', { make: [[1]] });
card(1, 'tho', tr('Lò đất'), '', { make: [[2]] });
card(1, 'tho', tr('Mỏ quặng'), '', { make: [[3]] });
card(1, 'tinh', tr('Lò kính'), '', { make: [[4]] });
card(1, 'tinh', tr('Xưởng giấy'), '', { make: [[5]] });
card(1, 'tinh', tr('Khung cửi'), '', { make: [[6]] });
card(1, 'quan', tr('Hàng rào'), '0', { shields: 1 });
card(1, 'quan', tr('Trại lính'), '3', { shields: 1 });
card(1, 'quan', tr('Tháp canh'), '2', { shields: 1 });
card(1, 'hoc', tr('Nhà thuốc'), '6', { science: 0 });
card(1, 'hoc', tr('Xưởng mộc'), '4', { science: 1 });
card(1, 'hoc', tr('Nhà chép sách'), '5', { science: 2 });
card(1, 'dan', tr('Giếng làng'), '', { vp: 2 });
card(1, 'dan', tr('Nhà tắm'), '1', { vp: 3 });
card(1, 'dan', tr('Miếu'), '', { vp: 2 });
card(1, 'buon', tr('Quán trọ Đông'), '', { trade: 'right' });
card(1, 'buon', tr('Quán trọ Tây'), '', { trade: 'left' });
card(1, 'buon', tr('Chợ làng'), '', { trade: 'made' });
card(1, 'buon', tr('Tiền trang'), '', { coins: 5 });
card(1, 'tho', tr('Vườn rừng'), '$1', { make: [[0, 2]] });
card(1, 'tho', tr('Hầm lộ'), '$1', { make: [[1, 3]] });
card(1, 'tho', tr('Đồi sét'), '$1', { make: [[2, 3]] });
card(1, 'tho', tr('Bìa rừng'), '$1', { make: [[0, 1]] });

card(2, 'tho', tr('Xưởng cưa'), '$1', { make: [[0], [0]] });
card(2, 'tho', tr('Công trường đá'), '$1', { make: [[1], [1]] });
card(2, 'tho', tr('Lò gạch'), '$1', { make: [[2], [2]] });
card(2, 'tho', tr('Xưởng rèn'), '$1', { make: [[3], [3]] });
card(2, 'tinh', tr('Lò kính lớn'), '', { make: [[4]] });
card(2, 'tinh', tr('Phường giấy'), '', { make: [[5]] });
card(2, 'tinh', tr('Phường dệt'), '', { make: [[6]] });
card(2, 'quan', tr('Tường thành'), '111', { shields: 2 });
card(2, 'quan', tr('Chuồng ngựa'), '302', { shields: 2 }, tr('Nhà thuốc'));
card(2, 'quan', tr('Trường bắn'), '003', { shields: 2 }, tr('Xưởng mộc'));
card(2, 'quan', tr('Đồn biên'), '330', { shields: 2 });
card(2, 'hoc', tr('Y quán'), '224', { science: 0 }, tr('Nhà thuốc'));
card(2, 'hoc', tr('Phòng thí nghiệm'), '225', { science: 1 }, tr('Xưởng mộc'));
card(2, 'hoc', tr('Thư viện'), '116', { science: 2 }, tr('Nhà chép sách'));
card(2, 'hoc', tr('Trường làng'), '05', { science: 2 });
card(2, 'dan', tr('Đền thờ'), '024', { vp: 3 }, tr('Miếu'));
card(2, 'dan', tr('Cầu ngói'), '222', { vp: 4 }, tr('Nhà tắm'));
card(2, 'dan', tr('Tượng đá'), '330', { vp: 4 }, tr('Giếng làng'));
card(2, 'dan', tr('Công đường'), '026', { vp: 5 }, tr('Nhà chép sách'));
card(2, 'buon', tr('Chợ huyện'), '22', { make: [[4, 5, 6]] }, tr('Quán trọ Đông'));
card(2, 'buon', tr('Trạm ngựa'), '00', { make: [[0, 1, 2, 3]] }, tr('Chợ làng'));
card(2, 'buon', tr('Vườn dâu'), '', { per: { of: ['tho'], who: 'all', coins: 1 } });
card(2, 'buon', tr('Chợ đầu mối'), '', { per: { of: ['tinh'], who: 'all', coins: 2 } });

card(3, 'quan', tr('Công sự'), '1113', { shields: 3 }, tr('Tường thành'));
card(3, 'quan', tr('Xưởng công thành'), '2223', { shields: 3 });
card(3, 'quan', tr('Trại cấm quân'), '1333', { shields: 3 });
card(3, 'quan', tr('Kho vũ khí'), '0036', { shields: 3 });
card(3, 'hoc', tr('Thái y viện'), '2245', { science: 0 }, tr('Y quán'));
card(3, 'hoc', tr('Đài thiên văn'), '3346', { science: 1 }, tr('Phòng thí nghiệm'));
card(3, 'hoc', tr('Hàn lâm viện'), '1114', { science: 0 }, tr('Trường làng'));
card(3, 'hoc', tr('Văn miếu'), '0056', { science: 2 }, tr('Thư viện'));
card(3, 'hoc', tr('Quốc tử giám'), '0045', { science: 1 }, tr('Trường làng'));
card(3, 'hoc', tr('Sử quán'), '0356', { science: 2 }, tr('Thư viện'));
card(3, 'dan', tr('Đài kỷ niệm'), '11223', { vp: 7 }, tr('Tượng đá'));
card(3, 'dan', tr('Hoàng cung'), '0123456', { vp: 8 });
card(3, 'dan', tr('Thái miếu'), '223456', { vp: 7 }, tr('Đền thờ'));
card(3, 'dan', tr('Cầu đá'), '11130', { vp: 5 });
card(3, 'dan', tr('Toà thị chính'), '1134', { vp: 6 });
card(3, 'dan', tr('Vườn thượng uyển'), '220', { vp: 5 }, tr('Cầu ngói'));
card(3, 'buon', tr('Bến cảng'), '036', { per: { of: ['tho'], who: 'self', coins: 1, vp: 1 } });
card(3, 'buon', tr('Hải đăng'), '14', { per: { of: ['buon'], who: 'self', coins: 1, vp: 1 } });
card(3, 'buon', tr('Thương hội'), '225', { per: { of: ['tinh'], who: 'self', coins: 2, vp: 2 } });
card(3, 'buon', tr('Hí trường'), '113', { per: { of: ['tang'], who: 'self', coins: 3, vp: 1 } });

card(3, 'hoi', tr('Phường thợ'), '33246', { per: { of: ['tho'], who: 'near', vp: 1 } });
card(3, 'hoi', tr('Phường nghệ'), '1133', { per: { of: ['tinh'], who: 'near', vp: 2 } });
card(3, 'hoi', tr('Phường quan'), '000156', { per: { of: ['dan'], who: 'near', vp: 1 } });
card(3, 'hoi', tr('Phường buôn'), '456', { per: { of: ['buon'], who: 'near', vp: 1 } });
card(3, 'hoi', tr('Phường võ'), '1113', { per: { of: ['thua'], who: 'near', vp: 1 } });
card(3, 'hoi', tr('Phường sĩ'), '22245', { per: { of: ['quan'], who: 'near', vp: 1 } });
card(3, 'hoi', tr('Phường thuyền'), '000456', { per: { of: ['tho', 'tinh', 'hoi'], who: 'self', vp: 1 } });
card(3, 'hoi', tr('Phường nho'), '00336', { science: 3 });
card(3, 'hoi', tr('Phường mộc'), '2222', { per: { of: ['tang'], who: 'all', vp: 1 } });
card(3, 'hoi', tr('Phường đá'), '111226', { per: { of: ['hoc'], who: 'near', vp: 1 } });

export const CARDS = list;

export interface Wonder { name: string; icon: string; res: number; stages: (Gain & { cost: number[] })[] }
const stage = (cost: string, gain: Gain) => ({ cost: [...cost].map(Number), ...gain });
export const WONDERS: Wonder[] = [
  { name: tr('Tháp Chàm'), icon: '🏰', res: 2, stages: [stage('22', { vp: 3 }), stage('000', { shields: 2 }), stage('1111', { vp: 7 })] },
  { name: tr('Hoàng thành'), icon: '🏯', res: 1, stages: [stage('00', { vp: 3 }), stage('111', { make: [[0, 1, 2, 3]] }), stage('2222', { vp: 7 })] },
  { name: tr('Chùa Một Cột'), icon: '🌸', res: 0, stages: [stage('11', { vp: 3 }), stage('000', { coins: 9 }), stage('5533', { vp: 7 })] },
  { name: tr('Thành Cổ Loa'), icon: '🐚', res: 3, stages: [stage('00', { shields: 1, vp: 3 }), stage('222', { shields: 2 }), stage('3333', { vp: 7 })] },
  { name: tr('Văn Miếu Môn'), icon: '🐢', res: 5, stages: [stage('11', { vp: 3 }), stage('226', { science: 3 }), stage('0000', { vp: 7 })] },
  { name: tr('Phố Hội'), icon: '🏮', res: 6, stages: [stage('22', { vp: 3 }), stage('004', { make: [[4, 5, 6]] }), stage('111', { vp: 7 })] },
  { name: tr('Tháp Rùa'), icon: '🗼', res: 4, stages: [stage('00', { vp: 3 }), stage('113', { coins: 4, shields: 1 }), stage('2226', { vp: 8 })] },
];
