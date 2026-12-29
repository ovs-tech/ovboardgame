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
Menu SHALL có chơi tiếp, hướng dẫn, điều khiển, bật tắt tiếng, ván mới và cất hộp; chỉ hỏi xác nhận khi thao tác làm mất ván đang dở. Chơi một máy và ván còn dở, dòng cất hộp SHALL có hai nút cạnh nhau: cất hộp giữ ván và bỏ ván.

#### Scenario: Ván mới khi chưa xong
- **WHEN** bấm ván mới lần đầu
- **THEN** hỏi lại trước khi bỏ ván

#### Scenario: Cất hộp giữ ván
- **WHEN** ván còn dở, bấm cất hộp
- **THEN** về kệ ngay, ván còn nguyên

#### Scenario: Bỏ ván
- **WHEN** ván còn dở, bấm bỏ ván hai lần
- **THEN** ván bị xoá và về kệ

#### Scenario: Trong phòng
- **WHEN** mở menu
- **THEN** ván của máy khác vẫn chạy

### Requirement: Thao tác tay
Người chơi SHALL tự làm động tác (lắc đổ xúc xắc, kéo quân, nặn bài, rút thanh gỗ), mỗi người có chỗ ngồi và nút riêng xoay về phía mình; máy lo sổ sách.

#### Scenario: Bài úp
- **WHEN** chủ bài chưa nặn hoặc cầm lên
- **THEN** bài vẫn úp

### Requirement: Âm thanh và rung
App SHALL phát tiếng tổng hợp và rung (nơi hỗ trợ) khi lắc, đi, đá, thắng, tiếng đi hợp với đồ chơi của game (lá bài, quân cờ, xu, sỏi); tắt tiếng thì tắt cả hai; skin được thay bộ tiếng riêng.

#### Scenario: Tắt tiếng
- **WHEN** đã tắt trong menu hoặc cài đặt
- **THEN** không phát tiếng và không rung

### Requirement: Mừng người thắng
Khi ván kết thúc, app SHALL tung pháo giấy và đưa biên bản ra bằng hoạt cảnh, trừ khi hoạt cảnh đang tắt.

#### Scenario: Có người thắng
- **WHEN** ván kết thúc
- **THEN** pháo giấy rơi và không chặn chạm vào nút

### Requirement: Ghế đứng yên
Chơi một mình, ghế và bài của người thật MUST NOT đổi chỗ theo lượt, và không ghế nào bị lật ngược chữ.

#### Scenario: Tới lượt máy
- **WHEN** máy đang đi
- **THEN** ghế người thật vẫn ở dưới

### Requirement: Được mất thấy ngay tại chỗ
Khi điểm, xu, mạng của một ghế đổi hoặc một ghế bị loại, app SHALL báo ngay tại ghế đó (số bay lên, ghế rung, màn loé đỏ), trừ khi hoạt cảnh đang tắt.

#### Scenario: Ghi điểm
- **WHEN** một ghế được cộng điểm
- **THEN** số điểm vừa được bay lên ở ghế đó và không chặn chạm

#### Scenario: Lộ thẻ kín
- **WHEN** một thẻ kín của một ghế bị lật ở Mật thám
- **THEN** ghế đó rung và hiện hình con mắt, còn thẻ úp thêm vào hàng thì không báo gì

#### Scenario: Chia ván mới
- **WHEN** ván mới đưa điểm về đầu
- **THEN** không có số nào bay lên
