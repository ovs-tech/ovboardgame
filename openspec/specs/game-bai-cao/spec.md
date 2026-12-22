# game-bai-cao

## Purpose
Bài cào 3 lá 2–6 người, không theo lượt. Spec ghi luật và cách chơi game này trong app.

## Requirements

### Requirement: Lật bài
Ai cũng SHALL tự nặn và lật bài của mình bất cứ lúc nào; khi mọi người đã lật thì tay mạnh nhất được 1 điểm.

#### Scenario: Trong phòng
- **WHEN** chưa lật
- **THEN** máy khác không thấy bài

### Requirement: Thứ bậc
Tay bài SHALL xếp sáp, liêng (A-2-3 nhỏ nhất), ba tây, rồi nút (tổng chia 10 lấy dư).

#### Scenario: Sáp gặp liêng
- **WHEN** so bài
- **THEN** sáp thắng

### Requirement: Chia lại
Bất cứ ai SHALL chia ván mới được và điểm giữ nguyên.

#### Scenario: Ván mới
- **WHEN** đã có điểm
- **THEN** điểm cộng tiếp
