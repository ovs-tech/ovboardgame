# shelf

## Purpose
Kệ game là trang chủ: tìm, lọc, gợi ý hộp và mở lại ván đang dở.

## Requirements

### Requirement: Thứ tự hộp
Kệ SHALL xếp game còn mới (dưới 30 ngày kể từ `added`) lên đầu, mới nhất trước, kèm nhãn mới; hộp yêu thích được ghim lên đầu khi xem tất cả.

#### Scenario: Game mới phát hành
- **WHEN** hôm nay cách ngày `added` dưới 30 ngày
- **THEN** hộp đứng đầu kệ và có nhãn mới

### Requirement: Lọc, sắp xếp và tìm
Người chơi SHALL lọc được (tất cả, yêu thích, đang dở), sắp theo mới nhất hoặc mới chơi, và tìm theo tên gốc hoặc tên đã dịch; lựa chọn lọc được nhớ trong máy.

#### Scenario: Không có hộp nào
- **WHEN** bộ lọc hoặc từ khoá không khớp
- **THEN** hiện câu báo trống tương ứng

### Requirement: Chọn số người ngồi
Kệ SHALL cho chọn 1–6 người đang ngồi; hộp chơi được nổi lên, hộp khác mờ đi; một người thì hộp nào có máy chơi thay đều vừa.

#### Scenario: Bỏ chọn
- **WHEN** chạm lại số đang chọn
- **THEN** mọi hộp hiện bình thường

### Requirement: Ván đang dở
Kệ SHALL đánh dấu mọi hộp có ván chưa xong và đưa ván mới nhất xuống dải "chơi tiếp".

#### Scenario: Ván đã xong
- **WHEN** ván lưu có `gameover` hoặc `over`
- **THEN** không tính là đang dở

### Requirement: Tên hộp và kỷ lục
Hộp SHALL có tooltip tên game (bìa không dịch), tem số ván đã chơi, và kệ hiện kỷ lục lưu trong máy.

#### Scenario: Đã chơi
- **WHEN** game có ván được ghi
- **THEN** hộp đóng tem số ván
