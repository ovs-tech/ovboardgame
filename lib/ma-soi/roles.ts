// Danh sách vai. `max`: số lá tối đa; `size`: số lá thêm vào mỗi lần (chị em, anh em đi theo nhóm).
export type Side = 'village' | 'wolf' | 'solo';

export const ROLES = {
  wolf: { name: 'Sói', side: 'wolf', max: 6, hint: 'Mỗi đêm cùng bầy chọn một người để cắn.' },
  alpha: { name: 'Sói nguyền', side: 'wolf', hint: 'Sói. Một lần trong ván, biến người bầy vừa cắn thành sói thay vì giết.' },
  bigbad: { name: 'Sói to xấu', side: 'wolf', hint: 'Sói. Khi chưa có sói nào chết, mỗi đêm cắn thêm một người.' },
  whitewolf: { name: 'Sói trắng', side: 'solo', hint: 'Dậy cùng bầy sói. Đêm chẵn có thể giết một con sói. Thắng khi còn lại một mình.' },
  villager: { name: 'Dân làng', side: 'village', max: 18, hint: 'Không có phép. Ban ngày tranh luận và tìm ra sói.' },
  seer: { name: 'Tiên tri', side: 'village', hint: 'Mỗi đêm soi một người xem có phải sói không.' },
  guard: { name: 'Bảo vệ', side: 'village', hint: 'Mỗi đêm che một người khỏi sói cắn, không che một người hai đêm liền.' },
  witch: { name: 'Phù thủy', side: 'village', hint: 'Có một bình cứu và một bình độc, mỗi bình dùng một lần.' },
  hunter: { name: 'Thợ săn', side: 'village', hint: 'Khi chết được bắn theo một người.' },
  cupid: { name: 'Thần tình yêu', side: 'village', hint: 'Đêm đầu ghép đôi hai người. Một người chết thì người kia chết theo.' },
  littlegirl: { name: 'Cô bé', side: 'village', hint: 'Được hé mắt nhìn trộm khi sói dậy. Đừng để bị phát hiện.' },
  elder: { name: 'Già làng', side: 'village', hint: 'Chịu được một lần sói cắn. Nếu làng giết hoặc bắn, độc trúng già làng thì dân mất hết phép.' },
  idiot: { name: 'Thằng ngốc', side: 'village', hint: 'Bị làng bỏ phiếu thì lật bài và sống tiếp, nhưng mất quyền bỏ phiếu.' },
  scapegoat: { name: 'Kẻ thế thân', side: 'village', hint: 'Khi làng hòa phiếu, bạn bị loại thay.' },
  raven: { name: 'Con quạ', side: 'village', hint: 'Mỗi đêm có thể nguyền một người: hôm sau người đó bị tính thêm 2 phiếu.' },
  fox: { name: 'Cáo', side: 'village', hint: 'Ban đêm đánh hơi một người và hai người ngồi cạnh. Không thấy sói thì mất phép.' },
  bear: { name: 'Người dạy gấu', side: 'village', hint: 'Sáng ra, gấu gầm nếu sói ngồi sát bạn.' },
  knight: { name: 'Hiệp sĩ kiếm gỉ', side: 'village', hint: 'Nếu bị sói cắn chết, con sói gần nhất bên trái chết vào đêm sau.' },
  sisters: { name: 'Hai chị em', side: 'village', max: 2, size: 2, hint: 'Đêm đầu mở mắt nhận nhau.' },
  brothers: { name: 'Ba anh em', side: 'village', max: 3, size: 3, hint: 'Đêm đầu mở mắt nhận nhau.' },
  wildchild: { name: 'Đứa trẻ hoang', side: 'village', hint: 'Đêm đầu chọn một thần tượng. Thần tượng chết thì bạn thành sói.' },
  halfwolf: { name: 'Sói lai', side: 'village', hint: 'Đêm đầu tự chọn làm dân hay theo bầy sói.' },
  thief: { name: 'Ăn trộm', side: 'village', hint: 'Đêm đầu được đổi lấy một trong hai lá còn dư.' },
  piper: { name: 'Người thổi sáo', side: 'solo', hint: 'Mỗi đêm thôi miên hai người. Thắng khi mọi người còn sống đều bị thôi miên.' },
  angel: { name: 'Thiên thần', side: 'solo', hint: 'Thắng ngay nếu bị làng loại trong ngày đầu tiên. Sau đó là dân thường.' },
} satisfies Record<string, { name: string; side: Side; max?: number; size?: number; hint: string }>;

export type Role = keyof typeof ROLES;
export const ROLE_IDS = Object.keys(ROLES) as Role[];
/** Lá vào bầy sói ngay từ đầu. */
export const isWolfCard = (role: Role) => role === 'wolf' || role === 'alpha' || role === 'bigbad' || role === 'whitewolf';
