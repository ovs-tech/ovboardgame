# tonight-suggestions

## Purpose
Mục "Tối nay chơi gì" trên đầu kệ đổi tiêu đề, lời dẫn và gợi ý theo thời điểm.

## Requirements

### Requirement: Tiêu đề theo thời điểm
Tiêu đề và lời dẫn SHALL đổi theo buổi trong ngày, cuối tuần (tính cả tối thứ sáu) và dịp Noel, năm mới, Tết, Trung thu.

#### Scenario: Sau 2030
- **WHEN** ngày âm lịch chưa được khai
- **THEN** không có dịp Tết hay Trung thu

### Requirement: Gợi ý hộp
App SHALL gợi ý tối đa ba hộp vừa số người, kèm lý do, dựa trên buổi, dịp lễ và lịch sử chơi; gợi ý MUST giữ nguyên trong cùng một buổi.

#### Scenario: Vẽ lại trang
- **WHEN** cùng ngày, cùng buổi, cùng số người
- **THEN** gợi ý không đổi

#### Scenario: Bấm xúc xắc
- **WHEN** người chơi muốn ngẫu nhiên
- **THEN** hiện thêm một hộp vừa số người không trùng gợi ý
