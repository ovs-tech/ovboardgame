# game-tru-yeu

## Purpose
Trừ yêu 2–4 người hợp tác: xuyên bốn vùng, đánh quái và hạ trùm.

## Requirements

### Requirement: Chuẩn bị
Cả đội SHALL chọn trùm (vùng trùm đi cuối, ba vùng kia xáo), mỗi người một nhân vật, lối đánh, chiêu; máu 10.

#### Scenario: Chọn trùm
- **WHEN** bắt đầu
- **THEN** vùng của trùm là vùng cuối

### Requirement: Đường đi
Mỗi vùng SHALL có 4 chặng lá chuyện (lựa chọn, đổ d10, đổ d20) rồi ải gác; sau chặng 1 và 3 có thể rẽ đánh quái.

#### Scenario: Không rẽ
- **WHEN** cả đội đi thẳng
- **THEN** không đánh trận phụ

### Requirement: Chiến đấu
Trận đánh SHALL theo trình tự: tung d20 giành lượt, khai đòn rồi đổ, mỗi vùng một chiêu đặc biệt, quái phản đòn bằng d10; máu quái tăng theo số người.

#### Scenario: Đổ trượt
- **WHEN** dưới số trên lá
- **THEN** quái không mất máu

### Requirement: Vàng, gục và thắng
Mua đồ 3 vàng, lên cấp 5 vàng, không làm khi đang đánh; gục thì đổi hết vàng lấy 5 máu hoặc đồng đội góp; hạ trùm thì cả đội SHALL thắng, cả đội ngã ở ải gác hay trùm thì thua.

#### Scenario: Cả đội ngã ở trận phụ
- **WHEN** đang rẽ đánh
- **THEN** quái bỏ đi, không thua
