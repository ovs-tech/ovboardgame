# table-play

## Purpose
Khung bàn chơi và thao tác như board game thật, dùng chung cho mọi game.

## Requirements

### Requirement: Khung trong ván
Trong ván SHALL có thanh mỏng với nút menu, dòng nhật ký hoặc tên game, còn lại dành cho bàn, không cuộn trang.

#### Scenario: Mở menu
- **WHEN** chơi một máy
- **THEN** máy chơi thay và đồng hồ tự chạy đứng lại

### Requirement: Menu tạm dừng
Menu SHALL có chơi tiếp, hướng dẫn, điều khiển, bật tắt tiếng, ván mới và cất hộp; chỉ hỏi xác nhận khi thao tác làm mất ván đang dở.

#### Scenario: Ván mới khi chưa xong
- **WHEN** bấm ván mới lần đầu
- **THEN** hỏi lại trước khi bỏ ván

#### Scenario: Trong phòng
- **WHEN** mở menu
- **THEN** ván của máy khác vẫn chạy

### Requirement: Thao tác tay
Người chơi SHALL tự làm động tác (lắc đổ xúc xắc, kéo quân, nặn bài, rút thanh gỗ), mỗi người có chỗ ngồi và nút riêng xoay về phía mình; máy lo sổ sách.

#### Scenario: Bài úp
- **WHEN** chủ bài chưa nặn hoặc cầm lên
- **THEN** bài vẫn úp

### Requirement: Âm thanh và rung
App SHALL phát tiếng tổng hợp và rung (nơi hỗ trợ) khi lắc, đi, đá, thắng; tắt tiếng thì tắt cả hai; skin được thay bộ tiếng riêng.

#### Scenario: Tắt tiếng
- **WHEN** đã tắt trong menu hoặc cài đặt
- **THEN** không phát tiếng và không rung
