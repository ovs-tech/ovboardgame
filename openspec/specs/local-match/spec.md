# local-match

## Purpose
Ván chơi chung một máy được lưu lại để tải trang xong vẫn chơi tiếp.

## Requirements

### Requirement: Lưu và khôi phục ván
Ván một máy SHALL lưu trong `localStorage`, mỗi game một ván, và khôi phục khi mở lại.

#### Scenario: Tải lại trang
- **WHEN** ván đang dở
- **THEN** tiếp tục đúng trạng thái

### Requirement: Khoá lưu có phiên bản
Khoá lưu MUST có phiên bản theo từng game và được tăng khi hình dạng `G` đổi.

#### Scenario: Đổi cấu trúc ván
- **WHEN** khoá đã tăng
- **THEN** ván cũ không bị nạp nhầm

### Requirement: Đổi người theo lượt
Máy chung SHALL tự chuyển `playerID` sang ghế tới lượt, và sang đúng ghế khi ghế khác đi nước `seated`.

#### Scenario: Qua lượt
- **WHEN** lượt chuyển sang ghế sau
- **THEN** thao tác tính cho ghế đó
