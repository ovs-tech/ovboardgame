# game-lo-to

## Purpose
Lô tô 2–6 người, máy xổ số 1–90. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Tờ dò và xổ số
Mỗi người SHALL có tờ 3 hàng 9 cột, mỗi hàng 5 số theo cột hàng chục; ai cũng gọi số được trên máy chung, ghế 0 xổ trong phòng.

#### Scenario: Số chưa xổ
- **WHEN** máy khách nhận trạng thái
- **THEN** không biết thứ tự số sắp ra

### Requirement: Đánh dấu và Kinh
Người chơi SHALL chỉ đánh dấu số đã xổ trên tờ mình và hô Kinh khi đủ một hàng; hô sai bị ghi lỗi.

#### Scenario: Hô đúng
- **WHEN** một hàng đã đánh đủ
- **THEN** người đó thắng
