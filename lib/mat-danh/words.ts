export const WORDS = (
  'biển núi sông rừng mưa nắng gió mây trăng sao lửa đá cát đảo suối ruộng vườn chợ phố làng cầu đường thuyền xe tàu máy bay ' +
  'nhà cửa sổ mái bếp giường bàn ghế đèn gương đồng hồ chìa khoá sách vở bút giấy tranh đàn trống sáo kèn nón áo giày khăn ' +
  'gạo cơm phở bún bánh chè mắm muối đường mật ớt tỏi gừng chanh cam xoài chuối dừa sen tre lúa ngô khoai ' +
  'trâu bò ngựa dê chó mèo gà vịt lợn cá tôm cua ốc rùa rắn rồng phượng hổ voi khỉ chim ong bướm kiến ' +
  'vua quan lính thầy trò bác sĩ nông dân thợ rèn ngư dân ca sĩ diễn viên phi công đầu bếp ' +
  'tim tay chân mắt tai miệng răng tóc máu xương giấc mơ tiếng cười nước mắt mùa xuân mùa hạ tết hội cưới ' +
  'vàng bạc ngọc kim cương tiền kho kiếm cung khiên pháo cờ ấn ngai tháp đình chùa giếng ao hang động sa mạc băng tuyết sấm chớp'
).split(' ');
// ponytail: tách theo dấu cách nên từ ghép phải viết riêng ở đây.
export const PHRASES = ['máy bay', 'cửa sổ', 'đồng hồ', 'chìa khoá', 'bác sĩ', 'nông dân', 'thợ rèn', 'ngư dân', 'ca sĩ', 'diễn viên', 'phi công', 'đầu bếp', 'giấc mơ', 'tiếng cười', 'nước mắt', 'mùa xuân', 'mùa hạ', 'kim cương', 'hang động', 'sa mạc'];
const parts = new Set(['máy', 'bay', 'sổ', 'đồng', 'hồ', 'chìa', 'khoá', 'bác', 'sĩ', 'nông', 'dân', 'thợ', 'rèn', 'ngư', 'ca', 'diễn', 'viên', 'phi', 'công', 'đầu', 'bếp', 'giấc', 'mơ', 'tiếng', 'cười', 'nước', 'mắt', 'mùa', 'xuân', 'hạ', 'kim', 'cương', 'hang', 'động', 'sa', 'mạc']);
export const POOL = [...new Set([...WORDS.filter((w) => !parts.has(w)), ...PHRASES])];
