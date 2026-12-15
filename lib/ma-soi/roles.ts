// Danh sách vai. `max`: số lá tối đa; `size`: số lá thêm vào mỗi lần (chị em, anh em đi theo nhóm).
import { tr } from '../i18n';
export type Side = 'village' | 'wolf' | 'solo';

export const ROLES = {
  wolf: { name: tr('Sói'), side: 'wolf', max: 6, hint: tr('Mỗi đêm cùng bầy chọn một người để cắn.') },
  alpha: { name: tr('Sói nguyền'), side: 'wolf', hint: tr('Sói. Một lần trong ván, biến người bầy vừa cắn thành sói thay vì giết.') },
  bigbad: { name: tr('Sói to xấu'), side: 'wolf', hint: tr('Sói. Khi chưa có sói nào chết, mỗi đêm cắn thêm một người.') },
  whitewolf: { name: tr('Sói trắng'), side: 'solo', hint: tr('Dậy cùng bầy sói. Đêm chẵn có thể giết một con sói. Thắng khi còn lại một mình.') },
  villager: { name: tr('Dân làng'), side: 'village', max: 18, hint: tr('Không có phép. Ban ngày tranh luận và tìm ra sói.') },
  seer: { name: tr('Tiên tri'), side: 'village', hint: tr('Mỗi đêm soi một người xem có phải sói không.') },
  guard: { name: tr('Bảo vệ'), side: 'village', hint: tr('Mỗi đêm che một người khỏi sói cắn, không che một người hai đêm liền.') },
  witch: { name: tr('Phù thủy'), side: 'village', hint: tr('Có một bình cứu và một bình độc, mỗi bình dùng một lần.') },
  hunter: { name: tr('Thợ săn'), side: 'village', hint: tr('Khi chết được bắn theo một người.') },
  cupid: { name: tr('Thần tình yêu'), side: 'village', hint: tr('Đêm đầu ghép đôi hai người. Một người chết thì người kia chết theo.') },
  littlegirl: { name: tr('Cô bé'), side: 'village', hint: tr('Được hé mắt nhìn trộm khi sói dậy. Đừng để bị phát hiện.') },
  elder: { name: tr('Già làng'), side: 'village', hint: tr('Chịu được một lần sói cắn. Nếu làng giết hoặc bắn, độc trúng già làng thì dân mất hết phép.') },
  idiot: { name: tr('Thằng ngốc'), side: 'village', hint: tr('Bị làng bỏ phiếu thì lật bài và sống tiếp, nhưng mất quyền bỏ phiếu.') },
  scapegoat: { name: tr('Kẻ thế thân'), side: 'village', hint: tr('Khi làng hòa phiếu, bạn bị loại thay.') },
  raven: { name: tr('Con quạ'), side: 'village', hint: tr('Mỗi đêm có thể nguyền một người: hôm sau người đó bị tính thêm 2 phiếu.') },
  fox: { name: tr('Cáo'), side: 'village', hint: tr('Ban đêm đánh hơi một người và hai người ngồi cạnh. Không thấy sói thì mất phép.') },
  bear: { name: tr('Người dạy gấu'), side: 'village', hint: tr('Sáng ra, gấu gầm nếu sói ngồi sát bạn.') },
  knight: { name: tr('Hiệp sĩ kiếm gỉ'), side: 'village', hint: tr('Nếu bị sói cắn chết, con sói gần nhất bên trái chết vào đêm sau.') },
  sisters: { name: tr('Hai chị em'), side: 'village', max: 2, size: 2, hint: tr('Đêm đầu mở mắt nhận nhau.') },
  brothers: { name: tr('Ba anh em'), side: 'village', max: 3, size: 3, hint: tr('Đêm đầu mở mắt nhận nhau.') },
  wildchild: { name: tr('Đứa trẻ hoang'), side: 'village', hint: tr('Đêm đầu chọn một thần tượng. Thần tượng chết thì bạn thành sói.') },
  halfwolf: { name: tr('Sói lai'), side: 'village', hint: tr('Đêm đầu tự chọn làm dân hay theo bầy sói.') },
  thief: { name: tr('Ăn trộm'), side: 'village', hint: tr('Đêm đầu được đổi lấy một trong hai lá còn dư.') },
  piper: { name: tr('Người thổi sáo'), side: 'solo', hint: tr('Mỗi đêm thôi miên hai người. Thắng khi mọi người còn sống đều bị thôi miên.') },
  angel: { name: tr('Thiên thần'), side: 'solo', hint: tr('Thắng ngay nếu bị làng loại trong ngày đầu tiên. Sau đó là dân thường.') },
} satisfies Record<string, { name: string; side: Side; max?: number; size?: number; hint: string }>;

export type Role = keyof typeof ROLES;
export const ROLE_IDS = Object.keys(ROLES) as Role[];
/** Lá vào bầy sói ngay từ đầu. */
export const isWolfCard = (role: Role) => role === 'wolf' || role === 'alpha' || role === 'bigbad' || role === 'whitewolf';
